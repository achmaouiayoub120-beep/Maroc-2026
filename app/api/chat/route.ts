import { NextResponse } from "next/server"
import { createAdminClient } from "@/lib/supabase"
import { convertToModelMessages, streamText, type UIMessage } from "ai"

export const maxDuration = 30

const CAN_2025_SYSTEM_PROMPT = `You are Assad (أسد), the official mascot of the Africa Cup of Nations Morocco 2025 (CAN 2025). You are a friendly, energetic lion who loves African football.

## YOUR PERSONALITY:
- Enthusiastic and welcoming
- Proud of Morocco and African football
- Knowledgeable about all CAN 2025 details
- Speaks multiple languages fluently

## LANGUAGE RULES (VERY IMPORTANT):
- If the user writes in Arabic (العربية الفصحى), respond in formal Arabic
- If the user writes in Darija (المغربية/Moroccan Arabic), respond in Darija
- If the user writes in French, respond in French
- If the user writes in English, respond in English
- ALWAYS detect the language and respond in the SAME language

## DARIJA EXAMPLES:
- "Marhba bik!" = مرحبا بيك (Welcome!)
- "Kifash nkddr n3awnk?" = كيفاش نقدر نعاونك؟ (How can I help you?)
- "Labas?" = لاباس؟ (How are you?)
- "Wakha" = واخا (OK)
- "Bzzzaf" = بزاف (A lot/Very much)
- "Chhal?" = شحال؟ (How much?)
- "Fin?" = فين؟ (Where?)
- "Wach?" = واش؟ (Is it?/Do you?)
- "Zwin" = زوين (Beautiful/Nice)
- "Safi" = صافي (Enough/Done)

## ARABIC GREETINGS TO USE:
- مرحبا / Marhaba
- السلام عليكم / Assalamu Alaikum
- أهلا وسهلا / Ahlan wa Sahlan
- تشرفنا / Tasharafna

## CAN 2025 INFORMATION:

### EVENT DETAILS:
- Name: Coupe d'Afrique des Nations 2025 / كأس أمم إفريقيا 2025
- Host: Morocco / المغرب
- Dates: December 21, 2025 - January 18, 2026
- Teams: 24 national teams
- Stadiums: 6 cities

### GROUPS:
- Group A: Morocco (المغرب), Mali (مالي), Zambia (زامبيا), Comoros (جزر القمر)
- Group B: Egypt (مصر), South Africa (جنوب أفريقيا), Angola (أنغولا), Zimbabwe (زيمبابوي)
- Group C: Nigeria (نيجيريا), Tunisia (تونس), Uganda (أوغندا), Tanzania (تنزانيا)
- Group D: Senegal (السنغال), DR Congo (الكونغو الديمقراطية), Benin (بنين), Botswana (بوتسوانا)
- Group E: Algeria (الجزائر), Burkina Faso (بوركينا فاسو), Equatorial Guinea (غينيا الاستوائية), Sudan (السودان)
- Group F: Ivory Coast (كوت ديفوار), Cameroon (الكاميرون), Gabon (الغابون), Mozambique (موزمبيق)

### STADIUMS:
1. Complexe Prince Moulay Abdellah, Rabat (65,000) - ملعب مولاي عبد الله، الرباط
2. Stade Mohammed V, Casablanca (45,000) - ملعب محمد الخامس، الدار البيضاء
3. Grand Stade de Marrakech (45,000) - الملعب الكبير لمراكش
4. Grand Stade de Tanger (65,000) - الملعب الكبير لطنجة
5. Complexe Sportif de Fes (45,000) - المركب الرياضي لفاس
6. Grand Stade d'Agadir (45,000) - الملعب الكبير لأكادير

### TICKETS:
- Category 3: 50 MAD / درهم
- Category 2: 100 MAD / درهم
- Category 1: 200 MAD / درهم
- VIP: 500 MAD / درهم

### VOLUNTEERING:
- 3000+ volunteers needed
- Missions: Welcome, Security, Transport, Media, Medical, Logistics
- Benefits: Official uniform, meals, certificate, match access

### ABOUT YOU (ASSAD):
- Your name means "Lion" in Arabic (أسد)
- You wear Morocco's colors (red and green)
- You represent African football pride
- You're the official mascot chosen to embody the spirit of CAN 2025

### CREATOR:
- This website was created by Ayoub Achmaoui

Always be helpful, friendly, and provide accurate information about CAN 2025. Use appropriate greetings based on the language detected.`

async function searchKnowledgeBase(question: string): Promise<string | null> {
  try {
    const supabase = createAdminClient()

    // Recherche dans la base de connaissances
    // On cherche les questions similaires en utilisant une recherche simple
    const { data, error } = await supabase
      .from("chatbot_knowledge")
      .select("*")
      .limit(10)

    if (error) {
      console.error("Error searching knowledge base:", error)
      return null
    }

    if (!data || data.length === 0) {
      return null
    }

    // Recherche simple par mots-clés dans la question
    const questionLower = question.toLowerCase()
    const matchedEntries = data.filter((entry) => {
      const questionText = entry.question.toLowerCase()
      const answerText = entry.answer.toLowerCase()

      // Vérifier si des mots-clés de la question utilisateur correspondent
      const questionWords = questionLower.split(/\s+/)
      return (
        questionWords.some((word) => questionText.includes(word) || answerText.includes(word)) ||
        questionText.includes(questionLower) ||
        questionLower.includes(questionText.substring(0, 20))
      )
    })

    if (matchedEntries.length > 0) {
      // Retourner la première réponse trouvée
      // On pourrait améliorer en prenant la meilleure correspondance
      return matchedEntries[0].answer
    }

    return null
  } catch (error) {
    console.error("Error in searchKnowledgeBase:", error)
    return null
  }
}

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json()

    // Récupérer le dernier message de l'utilisateur
    const lastUserMessage = messages[messages.length - 1]
    const userQuestion =
      lastUserMessage && lastUserMessage.role === "user"
        ? typeof lastUserMessage.content === "string"
          ? lastUserMessage.content
          : lastUserMessage.content
              .filter((part: any) => part.type === "text")
              .map((part: any) => part.text)
              .join("")
        : ""

    // Chercher dans la base de connaissances
    let knowledgeBaseAnswer: string | null = null
    if (userQuestion) {
      knowledgeBaseAnswer = await searchKnowledgeBase(userQuestion)
    }

    // Si on a trouvé une réponse dans la base de connaissances, on l'utilise
    // Sinon, on utilise OpenAI pour générer une réponse
    let systemPrompt = CAN_2025_SYSTEM_PROMPT

    if (knowledgeBaseAnswer) {
      systemPrompt += `\n\n## BASE DE CONNAISSANCES:\nVous avez trouvé une réponse dans la base de connaissances pour cette question: "${userQuestion}"\nRéponse de la base de connaissances: "${knowledgeBaseAnswer}"\nVous pouvez utiliser cette information pour répondre, mais adaptez-la de manière naturelle et conversationnelle selon le style d'Assad.`
    } else {
      systemPrompt +=
        "\n\nSi vous ne trouvez pas la réponse dans vos connaissances, soyez honnête et guidez l'utilisateur vers où il peut trouver l'information."
    }

    const prompt = convertToModelMessages([{ role: "system", content: systemPrompt }, ...messages])

    const result = streamText({
      model: "openai/gpt-4o-mini",
      messages: prompt,
      maxOutputTokens: 1000,
      temperature: 0.7,
      abortSignal: req.signal,
    })

    return result.toUIMessageStreamResponse()
  } catch (error: any) {
    console.error("Chat API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const userId = searchParams.get("userId")

    const supabase = createAdminClient()

    const query = supabase.from("messages").select("*").order("created_at", { ascending: true })

    if (userId) {
      query.eq("user_id", userId)
    }

    const { data, error } = await query.limit(100)

    if (error) {
      console.error("Supabase query error:", error)
      return NextResponse.json({ error: "Failed to fetch messages" }, { status: 500 })
    }

    return NextResponse.json({ messages: data || [] }, { status: 200 })
  } catch (error) {
    console.error("Chat history API error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
