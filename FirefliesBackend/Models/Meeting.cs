using System;

namespace FirefliesBackend.Models
{
    public class Meeting
    {
        public int Id { get; set; }
        public string FirefliesId { get; set; } = string.Empty;
        /*
        behiend the scenes,
        private string _firefliesId;

        public string FirefliesId
        {
            get { return _firefliesId; }
            set { _firefliesId = value; }
        }
        */
        public string Title { get; set; } = string.Empty;// set default value to empty string, instead of null
        public DateTime? MeetingDate { get; set; }
        public int DurationSeconds { get; set; }
        public string TranscriptJson { get; set; } = string.Empty;
        public string Summary { get; set; } = string.Empty;
        public string SummaryFileContent { get; set; } = string.Empty;

        public string? BulletGist { get; set; }// can be null
        public string? ActionItems { get; set; }
        public string? Keywords { get; set; }
        public string? ExtendedSectionsJson { get; set; }
       public string? AudioUrl { get; set; }
         public string? SummaryPreferencesJson { get; set; }
         public string? UserEditedSummary { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}