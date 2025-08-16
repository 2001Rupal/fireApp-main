using System;

namespace FirefliesBackend.Models
{
    public class Meeting
    {
        public int Id { get; set; }
        public string FirefliesId { get; set; } = string.Empty;
        public string Title { get; set; }
        public DateTime? MeetingDate { get; set; }
        public int DurationSeconds { get; set; }
        public string TranscriptJson { get; set; }
        public string Summary { get; set; }
        public string SummaryFileContent { get; set; }
        public string? BulletGist { get; set; } // ✅ NEW FIELD
        public string? ActionItems { get; set; } // ✅ NAYI PROPERTY
        public string? Keywords { get; set; }    // ✅ NAYI PROPERTY
        public byte[]? AudioData { get; set; }
        public string? AudioFileName { get; set; }
        
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}

