

using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using FirefliesBackend.Services;
using System;
using System.Linq;
using FirefliesBackend.Data; // add
using FirefliesBackend.Models; // optional for mapping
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
        private readonly IFirefliesClient _ff;
        private readonly AppDbContext _db;

        public ExternalController(IFirefliesClient ff, AppDbContext db)
        {
            _ff = ff;
            _db = db;
        }

        [HttpGet("meetings")]
        public async Task<IActionResult> GetMeetings(int limit = 25)
        {
            // still useful for showing recent from Fireflies — keep as is
            var query = @"query Transcripts($limit:Int){
              transcripts(limit:$limit){
                id title date duration summary { overview short_summary }
              }
            }";

            var doc = await _ff.QueryAsync(query, new { limit });
            return Ok(doc.RootElement.GetProperty("data").GetProperty("transcripts"));
        }

        [HttpGet("meetings/{id}")]
        public async Task<IActionResult> GetMeeting(string id)
        {
            // 1) Try DB first (by FirefliesId)
            var dbMeeting = await _db.Meetings.FirstOrDefaultAsync(m => m.FirefliesId == id);
            if (dbMeeting != null)
            {
                // map DB Meeting -> shape expected by frontend (similar to Fireflies transcript)
                var mapped = new
                {
                    id = dbMeeting.FirefliesId,
                    title = dbMeeting.Title,
                    date = dbMeeting.MeetingDate,
                    duration = dbMeeting.DurationSeconds,
                    // sentences should be JSON array, so parse transcriptJson
                    sentences = string.IsNullOrWhiteSpace(dbMeeting.TranscriptJson)
                                ? Array.Empty<object>()
                                : JsonSerializer.Deserialize<object[]>(dbMeeting.TranscriptJson),
                    summary = new
                    {
                       overview = dbMeeting.Summary,
                        short_summary = dbMeeting.Summary,
                        bullet_gist = dbMeeting.BulletGist,
                        action_items = string.IsNullOrWhiteSpace(dbMeeting.ActionItems) ? null : JsonSerializer.Deserialize<object>(dbMeeting.ActionItems), // ✅ NAYI LINE
                        keywords = string.IsNullOrWhiteSpace(dbMeeting.Keywords) ? null : JsonSerializer.Deserialize<object>(dbMeeting.Keywords)          // ✅ NAYI LINE
                    },

                    
                    summaryFileContent = dbMeeting.SummaryFileContent, 
                     audio_url = dbMeeting.AudioData != null ? $"/api/meetings/{dbMeeting.Id}/audio" : null

                };
                return Ok(mapped);
            }

            // 2) Not in DB -> fetch from Fireflies, persist, then return Fireflies response
           var query = @"query Transcript($id:String!){
  transcript(id:$id){
    id
    title
    date
    duration
    audio_url
    sentences { index text start_time end_time speaker_name }
    summary { 
      overview
      short_summary
      bullet_gist
      action_items
      keywords
      extended_sections {
        title
        content
      }
    }
  }
}";

            var doc = await _ff.QueryAsync(query, new { id });
            var transcriptEl = doc.RootElement.GetProperty("data").GetProperty("transcript");

            // Map Fireflies JSON -> Meeting model and save to DB (safe conversion)
            try
            {
                // 🔹 Extract extended_sections
                string? bulletGist = null;
                string? actionItems = null; // ✅ Naya variable
                string? keywords = null;    // ✅ Naya variable
                var extendedSections = "";

    if (transcriptEl.TryGetProperty("summary", out var summaryEl))
                {
                    if (summaryEl.TryGetProperty("bullet_gist", out var bgEl) && bgEl.ValueKind != JsonValueKind.Null)
                    {
                        bulletGist = bgEl.GetString();
                    }
                    // ✅ Naya Code ActionItems aur Keywords ke liye
                    if (summaryEl.TryGetProperty("action_items", out var aiEl) && aiEl.ValueKind != JsonValueKind.Null)
                    {
                        actionItems = aiEl.ToString(); // Assuming it might be an array, save as JSON string
                    }
                    if (summaryEl.TryGetProperty("keywords", out var kwEl) && kwEl.ValueKind != JsonValueKind.Null)
                    {
                        keywords = kwEl.ToString(); // Assuming it might be an array, save as JSON string
                    }


                    if (summaryEl.TryGetProperty("extended_sections", out var extEl) && extEl.ValueKind == JsonValueKind.Array)
                    {
                        // Bug Fix: 'heading' ki jagah 'title' use karein
                        extendedSections = string.Join("\n\n",
                            extEl.EnumerateArray()
                                .Select(e => $"➡️ {e.GetProperty("title").GetString()}:\n{e.GetProperty("content").GetString()}"));
                    }
                }

                
                var meeting = new Meeting
                {
                    FirefliesId = transcriptEl.GetProperty("id").GetString() ?? id,
                    Title = transcriptEl.GetProperty("title").GetString() ?? "",
                    MeetingDate = transcriptEl.TryGetProperty("date", out var d) && d.TryGetDateTimeOffset(out var dto) ? dto.DateTime : (DateTime?)null,
                    DurationSeconds = transcriptEl.TryGetProperty("duration", out var dur) && dur.TryGetInt32(out var duration) ? duration : 0,
                    TranscriptJson = transcriptEl.TryGetProperty("sentences", out var s) ? s.ToString() : "[]",
                    Summary = transcriptEl.TryGetProperty("summary", out var su) && su.TryGetProperty("overview", out var ov) ? ov.GetString() ?? "" : "",
                    ActionItems = actionItems, 
                    Keywords = keywords, 
                    BulletGist = bulletGist, 

                    SummaryFileContent = extendedSections 
                };
                

    string? audioUrl = transcriptEl.TryGetProperty("audio_url", out var audioUrlEl) ? audioUrlEl.GetString() : null;

                if (!string.IsNullOrEmpty(audioUrl))
    {
        try
        {
            var httpClient = new HttpClient();
            var audioBytes = await httpClient.GetByteArrayAsync(audioUrl);
            meeting.AudioData = audioBytes;

            var uri = new Uri(audioUrl);
            meeting.AudioFileName = Path.GetFileName(uri.LocalPath); 
        }
        catch (Exception ex)
        {
            Console.WriteLine($"Audio download failed from {audioUrl}: {ex.Message}");
        }
    }
                _db.Meetings.Add(meeting);
                await _db.SaveChangesAsync();
            }
            catch (Exception ex)
            {
                Console.WriteLine("Failed writing new meeting to DB: " + ex);
                // don't fail the response; return the Fireflies original payload
            }


            return Ok(transcriptEl);
        }
    }
}

