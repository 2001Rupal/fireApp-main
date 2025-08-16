

// import { useEffect, useState, useRef } from "react";
// import { useParams, useNavigate } from "react-router-dom";
// import { Download, ArrowLeftFromLine, Music4 } from 'lucide-react'; // Music4 icon import karen

// const API = import.meta.env.VITE_API_BASE_URL || "";

// // Helper functions (koi badlav nahin)
// function parseDate(value) {
//   if (!value) return null;
//   const n = typeof value === "number" ? value : Number(value) || null;
//   return n ? new Date(n) : new Date(value);
// }


// function useAutosizeTextArea(textAreaRef, value) {
//   useEffect(() => {
//     if (textAreaRef?.current) {
//       textAreaRef.current.style.height = "auto";
//       textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
//     }
//   }, [textAreaRef, value]);
// }

// export default function MeetingDetail() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const [meeting, setMeeting] = useState(null);
// const [summaryText, setSummaryText] = useState(""); // ✅ 'summary' ko 'summaryText' naam diya
//   // const [displaySummary, setDisplaySummary] = useState(""); 
//   const [dbId, setDbId] = useState(null);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [transcriptOpen, setTranscriptOpen] = useState(false);
//   // ✅ NAYA STATE
//   const [summaryPreferences, setSummaryPreferences] = useState({
//     overview: true,
//     action_items: true,
//     keywords: true,
//     bullet_gist: true,
//     extended_sections: true,
//   });

//   const textAreaRef = useRef(null);

//   useAutosizeTextArea(textAreaRef, summary);

//   useEffect(() => {
//     setLoading(true);
//     fetch(`${API}/api/external/meetings/${id}`)
//       .then(async (res) => {
//         if (!res.ok) throw new Error(await res.text());
//         return res.json();
//       })
//       .then((data) => {
//         setMeeting(data);
//         setSummary(data.summary?.overview ?? data.summary?.short_summary ?? "");
//         upsertMeetingToDb(data);
//       })
//       .catch((err) => {
//         console.error(err);
//         alert("Failed to load meeting details.");
//       })
//       .finally(() => setLoading(false));
//   }, [id]);
  
//   // ✅ NAYA useEffect LOGIC
// useEffect(() => {
//   // Step 1: Safety Check - Agar meeting ka data abhi nahi aaya hai, to kuch mat karo.
//   if (!meeting?.summary) {
//     return; 
//   }

//   // Step 2: Shuruaat - Ek khaali string banayein jismein hum summary jodenge.
//   let finalSummary = "";
//   const summaryData = meeting.summary;

//   // Step 3: Ek-ek karke sections ko check karo aur jodo.

//   // SECTION: Overview
//   if (summaryPreferences.overview && (summaryData.overview || summaryData.short_summary)) {
//     finalSummary += `## Overview\n${summaryData.overview || summaryData.short_summary}\n\n`;
//   }

//   // SECTION: Action Items (Yeh ek array ho sakta hai)
//   if (summaryPreferences.action_items && summaryData.action_items && summaryData.action_items.length > 0) {
//     // .join('\n') array ke har item ko nayi line mein daal dega.
//     finalSummary += `## Action Items\n${summaryData.action_items.join('\n')}\n\n`;
//   }

//   // SECTION: Keywords (Yeh bhi ek array ho sakta hai)
//   if (summaryPreferences.keywords && summaryData.keywords && summaryData.keywords.length > 0) {
//     // .join(', ') array ke items ke beech comma laga dega.
//     finalSummary += `## Keywords\n${summaryData.keywords.join(', ')}\n\n`;
//   }

//   // SECTION: Key Points / Bullet Gist
//   if (summaryPreferences.bullet_gist && summaryData.bullet_gist) {
//     finalSummary += `## Key Points\n${summaryData.bullet_gist}\n\n`;
//   }

//   // SECTION: Detailed Sections / Extended Sections
//   const extendedSummary = meeting.summaryFileContent; // Backend se aa raha hai
//   if (summaryPreferences.extended_sections && extendedSummary) {
//     finalSummary += `## Detailed Sections\n${extendedSummary}\n\n`;
//   }

//   // Step 4: Final Step - Jo nayi summary bani hai, use 'displaySummary' state mein daal do.
//   setSummaryText(finalSummary); // ✅ setDisplaySummary ki jagah setSummaryText


// }, [meeting]); // Dependency Array: Yeh effect tab chalega jab 'meeting' ya 'summaryPreferences' badlega.


// // ... useEffect ke baad ...

// const handleRegenerateSummary = () => {
//   // User ko warn karein ki manual changes overwrite ho jayenge
//   if (!window.confirm("This will overwrite any manual edits. Are you sure you want to regenerate the summary?")) {
//     return;
//   }

//   if (!meeting?.summary) return;

//   // Wahi filtering logic jo useEffect mein tha
//   let finalSummary = "";
//   const summaryData = meeting.summary;

//   if (summaryPreferences.overview && (summaryData.overview || summaryData.short_summary)) {
//     finalSummary += `## Overview\n${summaryData.overview || summaryData.short_summary}\n\n`;
//   }
//   if (summaryPreferences.action_items && summaryData.action_items) {
//     finalSummary += `## Action Items\n${summaryData.action_items.join('\n')}\n\n`;
//   }
//   // ... (baaki saare summary parts ka logic) ...
//    if (summaryPreferences.keywords && summaryData.keywords) {
//     finalSummary += `## Keywords\n${summaryData.keywords.join(', ')}\n\n`;
//   }
//   if (summaryPreferences.bullet_gist && summaryData.bullet_gist) {
//     finalSummary += `## Key Points\n${summaryData.bullet_gist}\n\n`;
//   }
//   const extendedSummary = meeting.summaryFileContent;
//   if (summaryPreferences.extended_sections && extendedSummary) {
//     finalSummary += `## Detailed Sections\n${extendedSummary}\n\n`;
//   }

//   // Textarea ke state ko naye summary se update kar dein
//   setSummaryText(finalSummary);
// };


//   // Niche ke functions mein koi badlav nahin
//   async function upsertMeetingToDb(data) {
//     try {
//       const extendedSummary = data.summary?.extended_sections
//         ?.map(e => `➡️ ${e.title}:\n${e.content}`)
//         .join('\n\n') ?? "";

//       const meetingDate = data?.date ? (typeof data.date === "number" ? new Date(Number(data.date)).toISOString() : new Date(data.date).toISOString()) : null;

//       const payload = {
//         FirefliesId: String(data?.id ?? ""),
//         Title: data?.title ?? "",
//         MeetingDate: meetingDate,
//         DurationSeconds: Math.round(Number(data?.duration ?? 0)),
//         TranscriptJson: JSON.stringify(data?.sentences ?? []),
//         Summary: data?.summary?.overview ?? data?.summary?.short_summary ?? "",
//         BulletGist: data.summary?.bullet_gist ?? "",
//         SummaryFileContent: extendedSummary
//       };
//       const res = await fetch(`${API}/api/meetings/upsert`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify(payload)
//       });
//       if (!res.ok) throw new Error(await res.text() || `Status ${res.status}`);
//       const saved = await res.json();
//       if (saved?.id) setDbId(saved.id);
//     } catch (err) {
//       console.error("Upsert failed:", err);
//     }
//   }

//   async function downloadSummaryFile() {
//     if (!dbId) return alert("Meeting not saved in DB yet.");
//     try {
//         const res = await fetch(`${API}/api/meetings/${dbId}/download-summary`);
//         if (!res.ok) throw new Error(await res.text());
//         const blob = await res.blob();
//         const url = window.URL.createObjectURL(blob);
//         const a = document.createElement("a");
//         a.href = url;
//         a.download = "summary.txt";
//         document.body.appendChild(a);
//         a.click();
//         a.remove();
//         window.URL.revokeObjectURL(url);
//     } catch (err) {
//         console.error(err);
//         alert("Failed to download summary.");
//     }
//   }

//   async function updateSummary() {
//     if (!dbId) return alert("Wait until meeting is saved to DB first.");
//     setSaving(true);
//     try {
//       const res = await fetch(`${API}/api/meetings/${dbId}/summary`, {
//         method: "PUT",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ summary })
//       });
//       if (!res.ok) throw new Error(await res.text());
//       alert("Summary updated successfully.");
//     } catch (err) {
//       console.error(err);
//       alert(`Summary update failed: ${err.message}`);
//     } finally {
//       setSaving(false);
//     }
//   }

//   if (loading) return <div style={{ textAlign: "center", marginTop: "60px" }}>Loading meeting details...</div>;
//   if (!meeting) return <div style={{ textAlign: "center", marginTop: "60px" }}>Meeting not found.</div>;

//   const d = parseDate(meeting.date);
  
//   // --- AUDIO URL LOGIC ---
//   const audioSrc = meeting?.audio_url 
//     ? (meeting.audio_url.startsWith('http') ? meeting.audio_url : `${API}${meeting.audio_url}`) 
//     : null;
//   // --- END AUDIO URL LOGIC ---
// const bulletGist = meeting.summary?.bullet_gist;

// const extendedSummary = meeting.summaryFileContent ?? 
//     (meeting.summary?.extended_sections
//       ?.map(e => `➡️ ${e.title}:\n${e.content}`)
//       .join('\n\n'));


//   return (
//     <div style={{ padding: "20px", maxWidth: "960px", margin: "auto" }}>
//       {/* Header */}
//       <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "28px", flexWrap: "wrap", position: "sticky", top: 0, backgroundColor: "var(--card)", padding: "14px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", zIndex: 100, borderRadius: "10px" }}>
//         <button onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeftFromLine /></button>
//         <div style={{ flex: "1 1 auto", minWidth: 0 }}>
//           <h2 style={{ margin: 0, fontWeight: 700, fontSize: "1.8rem", color: "var(--accent-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={meeting.title}>
//             {meeting.title}
//           </h2>
//           <div style={{ color: "var(--muted)", fontSize: "0.9rem", whiteSpace: "nowrap", marginTop: "4px" }}>
//             {d ? d.toLocaleString() : ""} • Duration: {Math.round(meeting.duration)} Minutes
//           </div>
//         </div>
//       </div>

//       {/* ✅ NAYA CUSTOMIZATION SECTION */}
// <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "20px" }}>
//   <h3 style={{ fontWeight: 600, marginBottom: "16px", fontSize: "1.15rem", color: "var(--accent)" }}>
//     Customize Summary
//   </h3>
//   <div style={{ display: "flex", flexWrap: "wrap", gap: "16px" }}>
//     {Object.keys(summaryPreferences).map((key) => (
//       <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
//         <input
//           type="checkbox"
//           checked={summaryPreferences[key]}
//           onChange={() => {
//             setSummaryPreferences(prev => ({ ...prev, [key]: !prev[key] }));
//           }}
//         />
//         {/* key ko behtar format mein dikhane ke liye */}
//         {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
//       </label>
//     ))}
//   </div>
// </section>

//      {/* Summary */}
//       <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "32px", display: "flex", flexDirection: "column" }}>
//         <div style={{ marginTop: "20px", display: "flex", gap: "16px", justifyContent: "space-between" }}>
//           <label htmlFor="summary-textarea" style={{ fontWeight: 600, marginBottom: "12px", fontSize: "1.15rem", color: "var(--accent)" }}>
//             Meeting Summary (editable)
//           </label>
//           <button onClick={downloadSummaryFile}><Download /></button>
//         </div>
//         <textarea id="summary-textarea" ref={textAreaRef} value={summary} onChange={(e) => setSummary(e.target.value)} rows={6} placeholder="Edit the meeting summary here..." aria-label="Edit meeting summary" style={{ resize: "vertical", fontFamily: "inherit", fontSize: "1rem", padding: "14px", borderRadius: "10px", border: "1px solid var(--border-muted)", transition: "border-color 0.3s ease", minHeight: "140px", maxHeight: "250px", boxSizing: "border-box" }} />
//         <div style={{ marginTop: "20px", display: "flex", gap: "16px", justifyContent: "space-between" }}>
//           <button onClick={updateSummary} disabled={!dbId || saving} aria-live="polite" className="btn btn-primary">
//             {saving ? "Updating..." : "Update Summary"}
//           </button>
//           <button disabled={!dbId} className="btn btn-secondary">
//             Next
//           </button>
//         </div>
//       </section>
// {/* ✅ NEW: Key Points (Bullet Gist) Section */}
//       {bulletGist && (
//         <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "32px" }}>
//           <h3 style={{ fontWeight: 600, marginBottom: "16px", fontSize: "1.15rem", color: "var(--accent)" }}>
//             Key Points
//           </h3>
//           <div 
//             style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}
//             dangerouslySetInnerHTML={{ __html: bulletGist.replace(/\n/g, '<br />') }}
//           />
//         </section>
//       )}
//       {/* ✅ NEW: Detailed Sections (Extended Summary) */}
//       {extendedSummary && (
//         <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "32px" }}>
//           <h3 style={{ fontWeight: 600, marginBottom: "16px", fontSize: "1.15rem", color: "var(--accent)" }}>
//             Detailed Sections
//           </h3>
//           <div style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}>
//             {extendedSummary}
//           </div>
//         </section>
//       )}



//      {/* Transcript toggle */}
//       <div style={{ marginBottom: "12px" }}>
//         <button onClick={() => setTranscriptOpen((open) => !open)} aria-expanded={transcriptOpen} aria-controls="transcript-section" style={{ padding: "10px 20px", borderRadius: "12px" }} className="btn btn-ghost">
//           {transcriptOpen ? "Hide Transcript ▲" : "Show Transcript ▼"}
//         </button>
//       </div>

//       {/* Transcript Section */}
//       <section id="transcript-section" tabIndex={0} aria-label="Meeting transcript" style={{ maxHeight: transcriptOpen ? "350px" : "0", overflowY: transcriptOpen ? "auto" : "hidden", transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)", backgroundColor: "var(--card)", padding: transcriptOpen ? "16px" : "0 16px", borderRadius: "14px", boxShadow: transcriptOpen ? "0 12px 36px rgba(15,23,42,0.1)" : "none", marginBottom: transcriptOpen ? "40px" : "0" }}>
//         {transcriptOpen && (
//           <>
//             {/* Audio Player */}
//             {audioSrc && (
//               <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.08)", marginBottom: "10px" }}>
//                 <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
//                   <Music4 size={20} color="var(--accent)" />
//                   <span style={{ fontSize: "0.85rem", color: "var(--accent)", whiteSpace: "nowrap" }}>
//                     Want to listen to the Transcript?
//                   </span>
//                 </div>
//                 <audio controls src={audioSrc} style={{ height: "28px", minWidth: "120px", maxWidth: "250px" }}>
//                   Your browser does not support the audio element.
//                 </audio>
//               </div>
//             )}
//             {/* Transcript Text */}
//             {meeting.sentences?.length ? (
//               meeting.sentences.map((s) => (
//                 <p key={s.index} style={{ marginBottom: "12px", wordBreak: "break-word" }}>
//                   <b style={{ color: "var(--accent-2)", fontStyle: "italic" }}>{s.speaker_name ?? "Speaker"}</b>: {s.text}
//                 </p>
//               ))
//             ) : (
//               <div style={{ padding: "24px", textAlign: "center", fontStyle: "italic" }}>
//                 Transcript not available
//               </div>
//             )}
//           </>
//         )}
//       </section>

//     </div>
//   );
// }




import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Download, ArrowLeftFromLine, Music4 } from 'lucide-react';

const API = import.meta.env.VITE_API_BASE_URL || "";

// Helper function: parseDate
function parseDate(value) {
  if (!value) return null;
  const n = typeof value === "number" ? value : Number(value) || null;
  return n ? new Date(n) : new Date(value);
}

// Helper hook: useAutosizeTextArea
function useAutosizeTextArea(textAreaRef, value) {
  useEffect(() => {
    if (textAreaRef?.current) {
      textAreaRef.current.style.height = "auto";
      textAreaRef.current.style.height = `${textAreaRef.current.scrollHeight}px`;
    }
  }, [textAreaRef, value]);
}

export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  // ✅ FIX: Sirf ek state 'summaryText' rakha hai textarea ke liye.
  const [summaryText, setSummaryText] = useState("");
  const [dbId, setDbId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [transcriptOpen, setTranscriptOpen] = useState(false);

  const [summaryPreferences, setSummaryPreferences] = useState({
    overview: true,
    action_items: true,
    keywords: true,
    bullet_gist: true,
    extended_sections: true,
  });

  const textAreaRef = useRef(null);

  // ✅ FIX: useAutosizeTextArea ko 'summaryText' se connect kiya hai.
  useAutosizeTextArea(textAreaRef, summaryText);

  // Initial data fetch
  useEffect(() => {
    setLoading(true);
    fetch(`${API}/api/external/meetings/${id}`)
      .then(async (res) => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then((data) => {
        setMeeting(data);
        // ✅ FIX: Yahan se setSummary hata diya hai. Ab yeh kaam neeche wala useEffect karega.
        upsertMeetingToDb(data);
      })
      .catch((err) => {
        console.error(err);
        alert("Failed to load meeting details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  // useEffect jo page load par default summary banata hai
  useEffect(() => {
    if (!meeting?.summary) return;

    let finalSummary = "";
    const summaryData = meeting.summary;

    if (summaryPreferences.overview && (summaryData.overview || summaryData.short_summary)) {
      finalSummary += `## Overview\n${summaryData.overview || summaryData.short_summary}\n\n`;
    }
    if (summaryPreferences.action_items && Array.isArray(summaryData.action_items)) {
      finalSummary += `## Action Items\n${summaryData.action_items.join('\n')}\n\n`;
    }
    if (summaryPreferences.keywords && Array.isArray(summaryData.keywords)) {
      finalSummary += `## Keywords\n${summaryData.keywords.join(', ')}\n\n`;
    }
    if (summaryPreferences.bullet_gist && summaryData.bullet_gist) {
      finalSummary += `## Key Points\n${summaryData.bullet_gist}\n\n`;
    }
    const extendedSummary = meeting.summaryFileContent ??
      (meeting.summary?.extended_sections?.map(e => `➡️ ${e.title}:\n${e.content}`).join('\n\n'));
    if (summaryPreferences.extended_sections && extendedSummary) {
      finalSummary += `## Detailed Sections\n${extendedSummary}\n\n`;
    }
    
    setSummaryText(finalSummary);
  }, [meeting]); // ✅ FIX: Dependency mein sirf 'meeting' hai, taaki yeh sirf ek baar chale jab data aaye.


  // Regenerate summary button ka function
  const handleRegenerateSummary = () => {
    if (!window.confirm("This will overwrite any manual edits. Are you sure?")) {
      return;
    }
    if (!meeting?.summary) return;

    let finalSummary = "";
    const summaryData = meeting.summary;

    if (summaryPreferences.overview && (summaryData.overview || summaryData.short_summary)) {
      finalSummary += `## Overview\n${summaryData.overview || summaryData.short_summary}\n\n`;
    }
    if (summaryPreferences.action_items && Array.isArray(summaryData.action_items)) {
      finalSummary += `## Action Items\n${summaryData.action_items.join('\n')}\n\n`;
    }
    if (summaryPreferences.keywords && Array.isArray(summaryData.keywords)) {
      finalSummary += `## Keywords\n${summaryData.keywords.join(', ')}\n\n`;
    }
    if (summaryPreferences.bullet_gist && summaryData.bullet_gist) {
      finalSummary += `## Key Points\n${summaryData.bullet_gist}\n\n`;
    }
    const extendedSummary = meeting.summaryFileContent ??
      (meeting.summary?.extended_sections?.map(e => `➡️ ${e.title}:\n${e.content}`).join('\n\n'));
    if (summaryPreferences.extended_sections && extendedSummary) {
      finalSummary += `## Detailed Sections\n${extendedSummary}\n\n`;
    }

    setSummaryText(finalSummary);
  };

  // DB functions (inmein koi badlav nahi, sirf updateSummary mein ek chhota sa fix)
  async function upsertMeetingToDb(data) {
    // ... Yeh function poora same rahega ...
    try {
        const extendedSummary = data.summary?.extended_sections
          ?.map(e => `➡️ ${e.title}:\n${e.content}`)
          .join('\n\n') ?? "";
  
        const meetingDate = data?.date ? (typeof data.date === "number" ? new Date(Number(data.date)).toISOString() : new Date(data.date).toISOString()) : null;
  
        const payload = {
          FirefliesId: String(data?.id ?? ""),
          Title: data?.title ?? "",
          MeetingDate: meetingDate,
          DurationSeconds: Math.round(Number(data?.duration ?? 0)),
          TranscriptJson: JSON.stringify(data?.sentences ?? []),
          Summary: data?.summary?.overview ?? data?.summary?.short_summary ?? "",
          BulletGist: data.summary?.bullet_gist ?? "",
          SummaryFileContent: extendedSummary
        };
        const res = await fetch(`${API}/api/meetings/upsert`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error(await res.text() || `Status ${res.status}`);
        const saved = await res.json();
        if (saved?.id) setDbId(saved.id);
      } catch (err) {
        console.error("Upsert failed:", err);
      }
  }

  async function downloadSummaryFile() {
    // ... Yeh function poora same rahega ...
    if (!dbId) return alert("Meeting not saved in DB yet.");
    try {
        const res = await fetch(`${API}/api/meetings/${dbId}/download-summary`);
        if (!res.ok) throw new Error(await res.text());
        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "summary.txt";
        document.body.appendChild(a);
        a.click();
        a.remove();
        window.URL.revokeObjectURL(url);
    } catch (err) {
        console.error(err);
        alert("Failed to download summary.");
    }
  }

  async function updateSummary() {
    if (!dbId) return alert("Wait until meeting is saved to DB first.");
    setSaving(true);
    try {
      const res = await fetch(`${API}/api/meetings/${dbId}/summary`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        // ✅ FIX: 'summary' ki jagah 'summaryText' state ko save karein
        body: JSON.stringify({ summary: summaryText })
      });
      if (!res.ok) throw new Error(await res.text());
      alert("Summary updated successfully.");
    } catch (err) {
      console.error(err);
      alert(`Summary update failed: ${err.message}`);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <div style={{ textAlign: "center", marginTop: "60px" }}>Loading meeting details...</div>;
  if (!meeting) return <div style={{ textAlign: "center", marginTop: "60px" }}>Meeting not found.</div>;

  const d = parseDate(meeting.date);
  const audioSrc = meeting?.audio_url ? (meeting.audio_url.startsWith('http') ? meeting.audio_url : `${API}${meeting.audio_url}`) : null;

  return (
    <div style={{ padding: "20px", maxWidth: "960px", margin: "auto" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: "20px", marginBottom: "28px", flexWrap: "wrap", position: "sticky", top: 0, backgroundColor: "var(--card)", padding: "14px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", zIndex: 100, borderRadius: "10px" }}>
        <button onClick={() => navigate(-1)} aria-label="Go back"><ArrowLeftFromLine /></button>
        <div style={{ flex: "1 1 auto", minWidth: 0 }}>
          <h2 style={{ margin: 0, fontWeight: 700, fontSize: "1.8rem", color: "var(--accent-2)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }} title={meeting.title}>
            {meeting.title}
          </h2>
          <div style={{ color: "var(--muted)", fontSize: "0.9rem", whiteSpace: "nowrap", marginTop: "4px" }}>
            {d ? d.toLocaleString() : ""} • Duration: {Math.round(meeting.duration)} Minutes
          </div>
        </div>
      </div>

      {/* ✅ ADDED: Naya Customization Section */}
      <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "20px" }}>
        <h3 style={{ fontWeight: 600, marginBottom: "16px", fontSize: "1.15rem", color: "var(--accent)" }}>
          Customize Summary
        </h3>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", alignItems: 'center' }}>
          {Object.keys(summaryPreferences).map((key) => (
            <label key={key} style={{ display: "flex", alignItems: "center", gap: "8px", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={summaryPreferences[key]}
                onChange={() => {
                  setSummaryPreferences(prev => ({ ...prev, [key]: !prev[key] }));
                }}
              />
              {key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
            </label>
          ))}
        </div>
        {/* ✅ ADDED: Step 4 ka Regenerate Button */}
        <div style={{ marginTop: '20px' }}>
          <button onClick={handleRegenerateSummary} className="btn btn-secondary">
            Regenerate from Selected
          </button>
        </div>
      </section>

      {/* Summary Section */}
      <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "32px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
          <label htmlFor="summary-textarea" style={{ fontWeight: 600, fontSize: "1.15rem", color: "var(--accent)" }}>
            Meeting Summary (editable)
          </label>
          <button onClick={downloadSummaryFile}><Download /></button>
        </div>
        {/* ✅ FIX: textarea ko 'summaryText' state se connect kiya */}
        <textarea id="summary-textarea" ref={textAreaRef} value={summaryText} onChange={(e) => setSummaryText(e.target.value)} rows={10} placeholder="Edit the meeting summary here..." aria-label="Edit meeting summary" style={{ resize: "vertical", fontFamily: "inherit", fontSize: "1rem", padding: "14px", borderRadius: "10px", border: "1px solid var(--border-muted)", minHeight: "140px", boxSizing: "border-box" }} />
        <div style={{ marginTop: "20px" }}>
          <button onClick={updateSummary} disabled={!dbId || saving} aria-live="polite" className="btn btn-primary">
            {saving ? "Saving..." : "Save Manual Edits"}
          </button>
        </div>
      </section>

      {/* Baaki ka JSX neeche same rahega... */}
      {meeting.summary?.bullet_gist && (
        <section style={{ backgroundColor: "var(--card)", padding: "24px", borderRadius: "14px", boxShadow: "0 12px 36px rgba(15,23,42,0.1)", marginBottom: "32px" }}>
          <h3 style={{ fontWeight: 600, marginBottom: "16px", fontSize: "1.15rem", color: "var(--accent)" }}>
            Original Key Points
          </h3>
          <div
            style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6' }}
            dangerouslySetInnerHTML={{ __html: meeting.summary.bullet_gist.replace(/\n/g, '<br />') }}
          />
        </section>
      )}

      {/* Transcript toggle */}
      <div style={{ marginBottom: "12px" }}>
        <button onClick={() => setTranscriptOpen((open) => !open)} aria-expanded={transcriptOpen} aria-controls="transcript-section" style={{ padding: "10px 20px", borderRadius: "12px" }} className="btn btn-ghost">
          {transcriptOpen ? "Hide Transcript ▲" : "Show Transcript ▼"}
        </button>
      </div>

      {/* Transcript Section */}
      <section id="transcript-section" tabIndex={0} aria-label="Meeting transcript" style={{ maxHeight: transcriptOpen ? "350px" : "0", overflowY: transcriptOpen ? "auto" : "hidden", transition: "max-height 0.4s cubic-bezier(0.4, 0, 0.2, 1)", backgroundColor: "var(--card)", padding: transcriptOpen ? "16px" : "0 16px", borderRadius: "14px", boxShadow: transcriptOpen ? "0 12px 36px rgba(15,23,42,0.1)" : "none", marginBottom: transcriptOpen ? "40px" : "0" }}>
        {/* ... Transcript ka poora JSX code same rahega ... */}
        {transcriptOpen && (
          <>
            {audioSrc && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", padding: "6px 10px", borderRadius: "8px", background: "rgba(255, 255, 255, 0.04)", border: "1px solid rgba(255, 255, 255, 0.08)", marginBottom: "10px" }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                  <Music4 size={20} color="var(--accent)" />
                  <span style={{ fontSize: "0.85rem", color: "var(--accent)", whiteSpace: "nowrap" }}>
                    Want to listen to the Transcript?
                  </span>
                </div>
                <audio controls src={audioSrc} style={{ height: "28px", minWidth: "120px", maxWidth: "250px" }}>
                  Your browser does not support the audio element.
                </audio>
              </div>
            )}
            {meeting.sentences?.length ? (
              meeting.sentences.map((s) => (
                <p key={s.index} style={{ marginBottom: "12px", wordBreak: "break-word" }}>
                  <b style={{ color: "var(--accent-2)", fontStyle: "italic" }}>{s.speaker_name ?? "Speaker"}</b>: {s.text}
                </p>
              ))
            ) : (
              <div style={{ padding: "24px", textAlign: "center", fontStyle: "italic" }}>
                Transcript not available
              </div>
            )}
          </>
        )}
      </section>

    </div>
  );
}