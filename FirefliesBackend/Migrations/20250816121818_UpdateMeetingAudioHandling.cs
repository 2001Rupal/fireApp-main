using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FirefliesBackend.Migrations
{
    /// <inheritdoc />
    public partial class UpdateMeetingAudioHandling : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "AudioData",
                table: "Meetings");

            migrationBuilder.RenameColumn(
                name: "AudioFileName",
                table: "Meetings",
                newName: "AudioUrl");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "AudioUrl",
                table: "Meetings",
                newName: "AudioFileName");

            migrationBuilder.AddColumn<byte[]>(
                name: "AudioData",
                table: "Meetings",
                type: "longblob",
                nullable: true);
        }
    }
}
