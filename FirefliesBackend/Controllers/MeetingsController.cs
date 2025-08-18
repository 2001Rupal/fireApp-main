
using Microsoft.AspNetCore.Mvc;
using System.Threading.Tasks;
using FirefliesBackend.Data;
using FirefliesBackend.Models;
using Microsoft.EntityFrameworkCore;
using System.Text;
using System;
using Microsoft.Extensions.Configuration;
using System.Text.Json;

namespace FirefliesBackend.Controllers
{
    [ApiController]
    [Route("api/meetings")]
    public class MeetingsController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly string _openAiApiKey;

        public MeetingsController(AppDbContext db, IHttpClientFactory httpClientFactory, IConfiguration config)
        {
            _db = db;
            _httpClientFactory = httpClientFactory;
            _openAiApiKey = config["OpenAI:ApiKey"] ?? "";
        }


        [HttpGet]
        public async Task<IActionResult> GetAllMeetings()
        {
            // Fetch all meetings, sorted by MeetingDate in descending order
            // and return only the necessary fields
            
            var meetings = await _db.Meetings
                .OrderByDescending(m => m.MeetingDate) // MeetingDate se sort karna behtar hai
                .Select(m => new
                {
                    id = m.Id,
                    firefliesId = m.FirefliesId,
                    title = m.Title,
                    meetingDate = m.MeetingDate, // Sahi date field bhejein
                    summary = m.Summary
                })
                .ToListAsync();

            return Ok(meetings);
        }

        [HttpGet("{id}/download-summary")]
        public async Task<IActionResult> DownloadSummary(int id)
        {
            var meeting = await _db.Meetings.FindAsync(id);
            if (meeting == null) return NotFound("Meeting not found");
            var textContent = $"Meeting Title: {meeting.Title}\nDate: {meeting.MeetingDate}\n\nSummary:\n{meeting.Summary}";
            var bytes = Encoding.UTF8.GetBytes(textContent);
            return File(bytes, "text/plain", "summary.txt");
        }

        [HttpPost("upsert")]
        public async Task<IActionResult> UpsertMeeting([FromBody] SaveMeetingDto dto)
        {
            if (dto == null || string.IsNullOrWhiteSpace(dto.FirefliesId))
            {
                return BadRequest("Invalid payload - FirefliesId required.");
            }

            try
            {
                var meeting = await _db.Meetings.FirstOrDefaultAsync(m => m.FirefliesId == dto.FirefliesId);

                if (meeting == null)
                {
                    meeting = new Meeting { FirefliesId = dto.FirefliesId };
                    _db.Meetings.Add(meeting);
                }

                // Update all properties from the DTO
                meeting.Title = dto.Title ?? "";
                
                    Console.WriteLine($"[LOG 2 - MeetingsController UPSERT]: Frontend se aayi date: {dto.MeetingDate}, Kind: {dto.MeetingDate?.Kind}");


                // ✅ YAHI HAI ASLI AUR FINAL FIX
                if (dto.MeetingDate.HasValue)
                {
                    meeting.MeetingDate = DateTime.SpecifyKind(dto.MeetingDate.Value, DateTimeKind.Utc);
                }
                else
                {
                    meeting.MeetingDate = null;
                }
                
                meeting.DurationSeconds = (int)Math.Round(dto.DurationSeconds);
                meeting.TranscriptJson = dto.TranscriptJson ?? "";
                meeting.Summary = dto.Summary ?? "";
                meeting.BulletGist = dto.BulletGist;
                meeting.ActionItems = dto.ActionItems;
                meeting.Keywords = dto.Keywords;
                meeting.ExtendedSectionsJson = dto.ExtendedSectionsJson;
                meeting.AudioUrl = dto.AudioUrl;
                
                await _db.SaveChangesAsync();
                return Ok(new { id = meeting.Id, firefliesId = meeting.FirefliesId });
            }
            catch (Exception ex)
            {
                Console.WriteLine("DB Upsert failed: " + ex);
                return StatusCode(500, "Database save failed. Check server logs.");
            }
        }
        
        [HttpPut("{id}/summary")]
        public async Task<IActionResult> UpdateSummary(int id, [FromBody] UpdateSummaryDto dto)
        {
            var m = await _db.Meetings.FindAsync(id);
            if (m == null) return NotFound();
            m.UserEditedSummary = dto.Summary; 
            await _db.SaveChangesAsync();
            return NoContent();
        }

        [HttpPut("{id}/preferences")]
        public async Task<IActionResult> UpdatePreferences(int id, [FromBody] UpdatePreferencesDto dto)
        {
            var meeting = await _db.Meetings.FindAsync(id);
            if (meeting == null)
            {
                return NotFound();
            }
            meeting.SummaryPreferencesJson = JsonSerializer.Serialize(dto.Preferences);
            await _db.SaveChangesAsync();
            return NoContent();
        }
    }

    // DTOs
    
    public record SaveMeetingDto(
        string FirefliesId,
        string Title,
        DateTime? MeetingDate,
        double DurationSeconds,
        string TranscriptJson,
        string Summary,
        string? BulletGist,
        string? ActionItems,
        string? Keywords,
        string? ExtendedSectionsJson,
        string? AudioUrl
    );

    public record UpdateSummaryDto(string Summary);
    public record UpdatePreferencesDto(JsonElement Preferences);
}