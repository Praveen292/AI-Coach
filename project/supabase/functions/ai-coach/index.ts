import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const { message, context } = await req.json();

    if (!message) {
      return new Response(
        JSON.stringify({ error: "Message is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const geminiApiKey = Deno.env.get("GEMINI_API_KEY");

    // Build context-aware prompt
    const systemPrompt = buildSystemPrompt(context || {});
    const fullPrompt = `${systemPrompt}\n\nStudent question: ${message}`;

    // Try Gemini if API key is available
    if (geminiApiKey) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [{ parts: [{ text: fullPrompt }] }],
              generationConfig: {
                temperature: 0.7,
                maxOutputTokens: 800,
              },
            }),
          }
        );

        if (response.ok) {
          const data = await response.json();
          const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
          if (text) {
            return new Response(
              JSON.stringify({ response: text, source: "gemini" }),
              { headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        }
      } catch (e) {
        console.error("Gemini error:", e.message);
      }
    }

    // Fallback: deterministic rule-based responses
    const fallback = generateFallbackResponse(message, context || {});
    return new Response(
      JSON.stringify({ response: fallback, source: "fallback" }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});

function buildSystemPrompt(context: Record<string, unknown>): string {
  const lines: string[] = [
    "You are the AI Placement Coach, an intelligent and friendly assistant helping students prepare for placement interviews.",
    "You provide personalized guidance based on the student's performance data.",
    "Be concise, encouraging, and actionable. Use clear language without jargon.",
  ];

  if (context.fullName) lines.push(`Student name: ${context.fullName}`);
  if (context.programmingLanguage) lines.push(`Programming language: ${context.programmingLanguage}`);
  if (context.targetRole) lines.push(`Target role: ${context.targetRole}`);
  if (context.currentLevel) lines.push(`Current level: ${context.currentLevel}`);
  if (context.evaluatedLevel) lines.push(`Evaluated level: ${context.evaluatedLevel}`);
  if (context.overallReadiness !== undefined) lines.push(`Overall readiness: ${context.overallReadiness}%`);
  if (context.dsaSolved !== undefined) lines.push(`DSA problems solved: ${context.dsaSolved}`);
  if (context.dsaAccuracy !== undefined) lines.push(`DSA accuracy: ${context.dsaAccuracy}%`);
  if (context.interviewReadiness !== undefined) lines.push(`Interview readiness: ${context.interviewReadiness ?? 'Not Assessed'}`);
  if (context.weakTopics && Array.isArray(context.weakTopics) && context.weakTopics.length > 0) {
    lines.push(`Weak topics: ${context.weakTopics.join(', ')}`);
  }
  if (context.learningProfile) lines.push(`Learning profile: ${context.learningProfile}`);
  if (context.streak !== undefined) lines.push(`Current streak: ${context.streak} days`);

  return lines.join('\n');
}

function generateFallbackResponse(message: string, context: Record<string, unknown>): string {
  const msg = message.toLowerCase();

  if (msg.includes('study today') || msg.includes('what should i')) {
    const level = context.currentLevel || 1;
    const weak = context.weakTopics as string[] | undefined;
    if (weak && weak.length > 0) {
      return `Based on your performance data, I recommend focusing on ${weak[0]} today. Your accuracy in this topic is below 60%, so reviewing fundamentals and practicing Easy-level problems would be most beneficial. You're currently at Level ${level} in your learning journey.`;
    }
    return `You're at Level ${level}. I recommend practicing problems from your current level's topics. Start with the fundamentals and work your way up. Consistency is key — try to solve at least 2-3 problems daily!`;
  }

  if (msg.includes('weak in dsa') || msg.includes('weak dsa') || msg.includes('why am i weak')) {
    const dsaAcc = context.dsaAccuracy || 0;
    return `Your DSA accuracy is currently ${dsaAcc}%. Weaknesses in DSA usually come from insufficient practice on specific topics. Focus on one topic at a time — start with Easy problems, understand the pattern, then move to Medium. Your learning profile suggests: ${context.learningProfile || 'Developing Learner'}.`;
  }

  if (msg.includes('binary search')) {
    return `Binary search is an efficient O(log n) search algorithm that works on sorted arrays. The key idea: repeatedly divide the search space in half. Compare the target with the middle element — if target is smaller, search the left half; if larger, search the right half. Practice problems: Find Minimum in Rotated Sorted Array, Search in Rotated Sorted Array. These are available in your DSA practice section.`;
  }

  if (msg.includes('dbms') && msg.includes('interview')) {
    return `Common DBMS interview questions include: 1) Explain ACID properties, 2) Difference between DELETE and TRUNCATE, 3) What is normalization? Explain different normal forms, 4) Explain joins with examples, 5) What is indexing and why is it important? You can practice these in the Core CS section under DBMS.`;
  }

  if (msg.includes('leetcode') && msg.includes('inefficient')) {
    return `If your LeetCode solution was inefficient, common causes include: 1) Using brute force instead of optimized approaches (e.g., O(n²) instead of O(n)), 2) Not using appropriate data structures (e.g., hash map for O(1) lookups), 3) Redundant computations. After syncing your submission via the Chrome Extension, I can analyze your code and suggest specific optimizations.`;
  }

  if (msg.includes('which topic') || msg.includes('next') || msg.includes('practice next')) {
    const weak = context.weakTopics as string[] | undefined;
    if (weak && weak.length > 0) {
      return `I recommend practicing ${weak[0]} next. This is your weakest topic based on recent performance data. Start with Easy problems, then progress to Medium once your accuracy exceeds 70%.`;
    }
    return `Based on your current level (${context.currentLevel || 1}), I recommend continuing with your current level's topics. Check the Learning Journey page for specific topics to focus on.`;
  }

  if (msg.includes('ready') || msg.includes('placement')) {
    const overall = context.overallReadiness || 0;
    const interview = context.interviewReadiness;
    return `Your overall placement readiness is ${overall}%. ${interview !== null && interview !== undefined ? `Interview readiness: ${interview}%` : 'Interview readiness: Not Assessed — take a mock interview to evaluate.'} Focus on your weak areas and take mock interviews regularly to improve your readiness score.`;
  }

  if (msg.includes('hello') || msg.includes('hi') || msg.includes('hey')) {
    return `Hello${context.fullName ? ', ' + context.fullName : ''}! I'm your AI Placement Coach. I can help you with study plans, explain concepts, analyze your performance, and guide your preparation. What would you like to work on today?`;
  }

  // Generic fallback
  return `I understand you're asking about "${message}". Based on your current progress at Level ${context.currentLevel || 1} with ${context.dsaSolved || 0} DSA problems solved, I recommend focusing on consistent practice and reviewing your weak topics. Check the Dashboard for your personalized recommendations, or ask me about specific topics like "Explain binary search" or "What should I study today?"`;
}
