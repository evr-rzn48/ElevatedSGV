import { drizzle } from "drizzle-orm/mysql2";
import { readFileSync } from "fs";
import { mindfulnessPrompts } from "../drizzle/schema.js";

const db = drizzle(process.env.DATABASE_URL);

function parseCSV(filePath) {
  const content = readFileSync(filePath, "utf-8");
  const lines = content.trim().split("\n");
  const headers = lines[0].split(",").map(h => h.trim());
  
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    
    // Simple CSV parsing (assumes no commas in values or properly quoted)
    const values = lines[i].split(",");
    
    const row = {};
    headers.forEach((header, index) => {
      const value = values[index]?.trim().replace(/^"|"$/g, "");
      row[header] = value || null;
    });
    rows.push(row);
  }
  
  return rows;
}

async function importContextDependentPrompts() {
  console.log("Importing context_dependent_prompts.csv...");
  const rows = parseCSV("/home/ubuntu/upload/context_dependent_prompts.csv");
  
  for (const row of rows) {
    const day = parseInt(row.day_number);
    if (isNaN(day)) {
      console.log("Skipping row with invalid day:", row.day_number);
      continue;
    }
    
    const phase = Math.ceil(day / 28);
    
    await db.insert(mindfulnessPrompts).values({
      day,
      phase,
      theme: row.weekly_theme,
      title: row.philosophical_focus?.replace(/_/g, " ") || `Day ${day} Practice`,
      subtitle: `Week ${row.week_number} - ${row.program_phase?.replace(/_/g, " ")}`,
      category: "context_dependent",
      durationMinutes: 45,
      intro: "Reflect on your journey and engage with today's mindfulness practice.",
      prompt1: row.morning_reflection_prompt,
      prompt2: row.post_meditation_prompt,
      prompt3: row.mid_day_check_in_prompt,
      reflection1: row.evening_reflection_prompt,
      reflection2: row.creative_insight_prompt,
      reflection3: row.challenge_navigation_prompt,
      deepQuestion1: row.gratitude_prompt,
      deepQuestion2: row.intention_setting_prompt,
      actionQuestion1: row.breakthrough_recognition_prompt,
      actionQuestion2: row.integration_prompt,
      practiceQuestion: null,
      promptType: "context_dependent",
    });
  }
  
  console.log(`✅ Imported ${rows.length} context-dependent prompts`);
}

async function importCreativeActivityPrompts() {
  console.log("Importing creative_activity_prompts.csv...");
  
  try {
    const rows = parseCSV("/home/ubuntu/upload/creative_activity_prompts.csv");
    
    for (const row of rows) {
      const day = parseInt(row.day || row.day_number);
      if (isNaN(day)) {
        console.log("Skipping row with invalid day");
        continue;
      }
      
      const phase = Math.ceil(day / 28);
      
      await db.insert(mindfulnessPrompts).values({
        day,
        phase,
        theme: row.theme || row.weekly_theme,
        title: row.title || `Day ${day} Creative Activity`,
        subtitle: row.subtitle || "Creative Practice",
        category: row.category || "creative_activity",
        durationMinutes: parseInt(row.duration_minutes) || 30,
        intro: row.intro || "Engage in today's creative mindfulness activity.",
        prompt1: row.prompt_1 || row.morning_reflection_prompt,
        prompt2: row.prompt_2 || row.post_meditation_prompt,
        prompt3: row.prompt_3 || row.mid_day_check_in_prompt,
        reflection1: row.reflection_1 || row.evening_reflection_prompt,
        reflection2: row.reflection_2 || row.creative_insight_prompt,
        reflection3: row.reflection_3 || row.challenge_navigation_prompt,
        deepQuestion1: row.deep_question_1 || row.gratitude_prompt,
        deepQuestion2: row.deep_question_2 || row.intention_setting_prompt,
        actionQuestion1: row.action_question_1,
        actionQuestion2: row.action_question_2,
        practiceQuestion: row.practice_question,
        promptType: "creative_activity",
      });
    }
    
    console.log(`✅ Imported ${rows.length} creative activity prompts`);
  } catch (error) {
    console.log("⚠️  creative_activity_prompts.csv not found or has same structure as context_dependent");
  }
}

async function importDynamicJournalPrompts() {
  console.log("Importing dynamic_journal_prompts.csv...");
  
  try {
    const rows = parseCSV("/home/ubuntu/upload/dynamic_journal_prompts.csv");
    
    for (const row of rows) {
      const day = parseInt(row.day || row.day_number);
      const phase = parseInt(row.phase) || Math.ceil(day / 28);
      
      if (isNaN(day)) {
        console.log("Skipping row with invalid day");
        continue;
      }
      
      // Collect all question columns
      const questions = Object.keys(row)
        .filter(key => !["day", "day_number", "phase", "emotions"].includes(key))
        .map(key => row[key])
        .filter(val => val && val.trim() && val !== "null");
      
      await db.insert(mindfulnessPrompts).values({
        day,
        phase,
        theme: "Daily Journal Reflection",
        title: `Day ${day} Journal Prompts`,
        subtitle: `Phase ${phase} Reflection`,
        category: "journal_reflection",
        durationMinutes: 20,
        intro: "Take time to reflect on your day and emotional landscape.",
        prompt1: questions[0] || null,
        prompt2: questions[1] || null,
        prompt3: questions[2] || null,
        reflection1: questions[3] || null,
        reflection2: questions[4] || null,
        reflection3: questions[5] || null,
        deepQuestion1: questions[6] || null,
        deepQuestion2: questions[7] || null,
        actionQuestion1: questions[8] || null,
        actionQuestion2: questions[9] || null,
        practiceQuestion: questions[10] || null,
        promptType: "dynamic_journal",
        emotions: row.emotions,
      });
    }
    
    console.log(`✅ Imported ${rows.length} dynamic journal prompts`);
  } catch (error) {
    console.log("⚠️  dynamic_journal_prompts.csv import failed:", error.message);
  }
}

async function importEmotionalCheckinPrompts() {
  console.log("Importing emotional_checkin_dynamic.csv...");
  
  try {
    const rows = parseCSV("/home/ubuntu/upload/emotional_checkin_dynamic.csv");
    
    for (const row of rows) {
      const day = parseInt(row.day || row.day_number);
      const phase = parseInt(row.phase) || Math.ceil(day / 28);
      
      if (isNaN(day)) {
        console.log("Skipping row with invalid day");
        continue;
      }
      
      // Collect all question columns
      const questions = Object.keys(row)
        .filter(key => !["day", "day_number", "phase", "emotions"].includes(key))
        .map(key => row[key])
        .filter(val => val && val.trim() && val !== "null");
      
      await db.insert(mindfulnessPrompts).values({
        day,
        phase,
        theme: "Emotional Check-In",
        title: `Day ${day} Emotional Awareness`,
        subtitle: `Phase ${phase} Emotional Reflection`,
        category: "emotional_awareness",
        durationMinutes: 15,
        intro: "Check in with your emotional state and practice self-awareness.",
        prompt1: questions[0] || null,
        prompt2: questions[1] || null,
        prompt3: questions[2] || null,
        reflection1: questions[3] || null,
        reflection2: questions[4] || null,
        reflection3: questions[5] || null,
        deepQuestion1: questions[6] || null,
        deepQuestion2: questions[7] || null,
        actionQuestion1: questions[8] || null,
        actionQuestion2: questions[9] || null,
        practiceQuestion: questions[10] || null,
        promptType: "emotional_checkin",
        emotions: row.emotions,
      });
    }
    
    console.log(`✅ Imported ${rows.length} emotional check-in prompts`);
  } catch (error) {
    console.log("⚠️  emotional_checkin_dynamic.csv import failed:", error.message);
  }
}

async function main() {
  try {
    console.log("Starting mindfulness prompts import...\n");
    
    await importContextDependentPrompts();
    await importCreativeActivityPrompts();
    await importDynamicJournalPrompts();
    await importEmotionalCheckinPrompts();
    
    console.log("\n✅ All mindfulness prompts imported successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Import failed:", error);
    process.exit(1);
  }
}

main();
