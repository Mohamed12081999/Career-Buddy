const upload = document.getElementById("resumeUpload");
const analyzeBtn = document.getElementById("analyzeBtn");
const output = document.getElementById("output");

async function extractTextFromFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = async (e) => {
      if (file.name.endsWith(".pdf")) {
        const typedArray = new Uint8Array(e.target.result);
        const pdf = await pdfjsLib.getDocument(typedArray).promise;
        let text = "";
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          text += content.items.map((s) => s.str).join(" ");
        }
        resolve(text);
      } else if (file.name.endsWith(".docx")) {
        const arrayBuffer = e.target.result;
        const { value } = await mammoth.extractRawText({ arrayBuffer });
        resolve(value);
      } else {
        resolve(e.target.result);
      }
    };
    if (file.name.endsWith(".pdf") || file.name.endsWith(".docx"))
      reader.readAsArrayBuffer(file);
    else reader.readAsText(file);
  });
}

function analyzeResume(text) {
  const foundSkills =
    text.match(
      /(excel|python|communication|sql|leadership|recruitment|management|presentation|problem solving|teamwork)/gi
    ) || [];
  const skills = [...new Set(foundSkills.map((s) => s.toLowerCase()))];

  const atsScore = Math.min(100, 60 + skills.length * 4);

  const missing = [
    "critical thinking",
    "data analysis",
    "decision making",
    "time management",
  ].filter((k) => !skills.includes(k));

  const jobs = [
    "HR Executive",
    "Talent Acquisition Specialist",
    "Recruitment Analyst",
    "HR Assistant",
    "People Operations Associate",
  ];

  const interviewQs = [
    "Tell me about yourself.",
    "What are your strengths and weaknesses?",
    "Why should we hire you?",
    "Describe a time you handled conflict at work.",
    "Where do you see yourself in 5 years?",
  ];

  const gdTopics = [
    "AI in HR – Boon or Bane?",
    "Remote Work – Productivity vs Comfort",
    "Data Privacy in the AI Era",
    "Work-Life Balance in Tech Companies",
  ];

  output.innerHTML = `
    <div class="card"><b>ATS Score:</b> ${atsScore}%</div>
    <div class="card"><b>Skills Found:</b> ${skills.join(", ") || "None"}</div>
    <div class="card"><b>Suggested Improvements:</b> Add ${missing.join(", ") || "No missing keywords"}</div>
    <div class="card"><b>Suggested Jobs:</b><ul>${jobs.map((j) => `<li>${j}</li>`).join("")}</ul></div>
    <div class="card"><b>Interview Questions:</b><ul>${interviewQs.map((q) => `<li>${q}</li>`).join("")}</ul></div>
    <div class="card"><b>Group Discussion Topics:</b><ul>${gdTopics.map((g) => `<li>${g}</li>`).join("")}</ul></div>
  `;
}

analyzeBtn.addEventListener("click", async () => {
  const file = upload.files[0];
  if (!file) {
    alert("Please upload a resume first!");
    return;
  }
  output.innerHTML = "<p>Analyzing your resume...</p>";
  const text = await extractTextFromFile(file);
  analyzeResume(text);
});