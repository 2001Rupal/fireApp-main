
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using FirefliesBackend.Services;
using System;
using System.Linq;
using FirefliesBackend.Data;
using FirefliesBackend.Models;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using System.Net.Http;
using System.IO;

namespace FirefliesBackend.Controllers
{
    [ApiController]
    [Route("api/external")]
    public class ExternalController : ControllerBase
    {
        // Injecting the Fireflies client and database context
        // This allows us to interact with the Fireflies API and our local database
        // to fetch and store meeting data.
        // The IFirefliesClient is an interface that abstracts the Fireflies API calls,
        // making it easier to mock in tests or switch implementations if needed.
        // The AppDbContext is our Entity Framework context for accessing the database.
        // This controller will handle requests related to external data, specifically from Fireflies.
        
        private readonly IFirefliesClient _ff;
        private readonly AppDbContext _db;

        public ExternalController(IFirefliesClient ff, AppDbContext db)
        {
            _ff = ff;
            _db = db;
        }

        // Endpoint to get a list of meetings with a limit
        [HttpGet("meetings")]
        public async Task<IActionResult> GetMeetings(int limit = 25)
        {
            var query = @"query Transcripts($limit:Int){
              transcripts(limit:$limit){
                id title date duration summary { overview short_summary }
              }
            }";

            var doc = await _ff.QueryAsync(query, new { limit });
            return Ok(doc.RootElement.GetProperty("data").GetProperty("transcripts"));
        }

     

        // Endpoint to get a specific meeting by its Fireflies ID


[HttpGet("meetings/{id}")]
public async Task<IActionResult> GetMeeting(string id)
{
    // First, check if the meeting exists in the database

    var dbMeeting = await _db.Meetings.FirstOrDefaultAsync(m => m.FirefliesId == id);


    // If it exists, return the database version
    if (dbMeeting != null)
    {
        if (dbMeeting.MeetingDate.HasValue)
        {
            dbMeeting.MeetingDate = DateTime.SpecifyKind(dbMeeting.MeetingDate.Value, DateTimeKind.Utc);
        }
        Console.WriteLine($"[LOG 3 - ExternalController REFRESH]: Database se nikli date: {dbMeeting.MeetingDate}, Kind: {dbMeeting.MeetingDate?.Kind}");

        //response format for the database meeting
        // and send to frontend
        // This maps the database meeting to a simplified object for the response.
        var mapped = new
        {
            id = dbMeeting.FirefliesId,
            title = dbMeeting.Title,
            date = dbMeeting.MeetingDate,
            duration = dbMeeting.DurationSeconds,
            dbId = dbMeeting.Id,
            sentences = dbMeeting.TranscriptJson,
            summary = new
            {
                overview = dbMeeting.Summary,
                short_summary = dbMeeting.Summary,
                bullet_gist = dbMeeting.BulletGist,
                action_items = dbMeeting.ActionItems,
                keywords = dbMeeting.Keywords,
                extended_sections = dbMeeting.ExtendedSectionsJson
            },
            audio_url = dbMeeting.AudioUrl,
            summaryPreferencesJson = dbMeeting.SummaryPreferencesJson,
            userEditedSummary = dbMeeting.UserEditedSummary
        };
        return Ok(mapped);
    }

    // If it doesn't exist, fetch from Fireflies


    try
    {
        var query = @"query Transcript($id:String!){
            transcript(id:$id){
            id title date duration audio_url
            sentences { index text start_time end_time speaker_name }
            summary { 
                overview short_summary bullet_gist action_items keywords
                extended_sections { title content }
            }
            }
        }";

        var doc = await _ff.QueryAsync(query, new { id });
        var transcriptEl = doc.RootElement.GetProperty("data").GetProperty("transcript");

//Parse Meeting Date into dateTime
        DateTime? meetingDate = null;
        if (transcriptEl.TryGetProperty("date", out var dateEl))
        {
            if (dateEl.ValueKind == JsonValueKind.Number && dateEl.TryGetInt64(out var unixTimestamp))
            {
                meetingDate = DateTimeOffset.FromUnixTimeMilliseconds(unixTimestamp).UtcDateTime;
            }
            else if (dateEl.ValueKind == JsonValueKind.String && dateEl.TryGetDateTimeOffset(out var dto))
            {
                meetingDate = dto.UtcDateTime;
            }
        }

        var meeting = new Meeting
        {
            FirefliesId = transcriptEl.GetProperty("id").GetString() ?? id,
            Title = transcriptEl.GetProperty("title").GetString() ?? "",
            MeetingDate = meetingDate,
        };


        string? bulletGist = null;
        string? actionItems = null;
        string? keywords = null;
        string? extendedSectionsJson = null;
        if (transcriptEl.TryGetProperty("summary", out var summaryEl) && summaryEl.ValueKind != JsonValueKind.Null)
        {
            if (summaryEl.TryGetProperty("bullet_gist", out var bgEl) && bgEl.ValueKind != JsonValueKind.Null) bulletGist = bgEl.GetString();
            if (summaryEl.TryGetProperty("action_items", out var aiEl) && aiEl.ValueKind != JsonValueKind.Null) actionItems = aiEl.ToString();
            if (summaryEl.TryGetProperty("keywords", out var kwEl) && kwEl.ValueKind != JsonValueKind.Null) keywords = kwEl.ToString();
            if (summaryEl.TryGetProperty("extended_sections", out var extEl) && extEl.ValueKind == JsonValueKind.Array) extendedSectionsJson = extEl.ToString();
        }
        meeting.DurationSeconds = transcriptEl.TryGetProperty("duration", out var dur) && dur.TryGetDouble(out var duration) ? (int)Math.Round(duration) : 0;
        meeting.TranscriptJson = transcriptEl.TryGetProperty("sentences", out var s) ? s.ToString() : "[]";
        meeting.Summary = transcriptEl.TryGetProperty("summary", out var su) && su.TryGetProperty("overview", out var ov) ? ov.GetString() ?? "" : "";
        meeting.ActionItems = actionItems;
        meeting.Keywords = keywords;
        meeting.BulletGist = bulletGist;
        meeting.ExtendedSectionsJson = extendedSectionsJson;
        meeting.AudioUrl = transcriptEl.TryGetProperty("audio_url", out var audioUrlEl) ? audioUrlEl.GetString() : null;

        Console.WriteLine($"[LOG 1 - ExternalController SAVE]: Fireflies se aayi date (UTC): {meeting.MeetingDate}, Kind: {meeting.MeetingDate?.Kind}");


        _db.Meetings.Add(meeting);
        // Save the meeting to the database
        await _db.SaveChangesAsync();

        var responseData = new {
            transcript = transcriptEl,
            dbId = meeting.Id
        };

        return Ok(JsonSerializer.SerializeToElement(responseData));
    }
    catch (HttpRequestException httpEx)
    {

        //503 = Fireflies service/network issue.
        Console.WriteLine($"[ERROR - ExternalController] Network error fetching from Fireflies: {httpEx.Message}");
        return StatusCode(503, new { message = "The Fireflies service is temporarily unavailable. Please try again later.", error = "NetworkError" });
    }
    catch (Exception ex)
    {

        //500 = Unexpected error in parsing/DB.
        Console.WriteLine("Failed processing Fireflies data: " + ex);
        return StatusCode(500, new { message = "An unexpected error occurred while processing data from Fireflies.", error = ex.GetType().Name });
    }
}
    }
}
