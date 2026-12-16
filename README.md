# LingoHunt

LingoHunt helps English learners feel ready for everyday conversations. It was built for Cornell Tech’s Product Studio, with international students and newcomers in New York City as its first audience. A learner may know how to order a drink or ask for directions and still freeze when the other person asks an unexpected question. LingoHunt lets them rehearse that moment before trying it in person.

[Open the web app](https://lingohunt-kappa.vercel.app/) · Watch the demo video:

https://github.com/user-attachments/assets/c74d935d-3393-4368-862c-c0ea5ddc8de5


## How it works

1. **Rehearse with AI.** Pick a scenario and record a reply in English. Gemini transcribes it, responds in character, and gives feedback on the reply. Azure Speech plays the character’s response in the selected accent.
2. **Try a real-world mission.** Use a checklist and suggested phrases during an everyday conversation, such as ordering a snack, asking about a transit ticket, or rescheduling an appointment.
3. **Reflect and keep going.** After an independent mission, record what happened in a written or dictated reflection and request AI feedback. The roadmap tracks completed missions, XP, streaks, and badges.

The app includes **10 English-speaking missions** from beginner to advanced, with American, British, Australian, and Singaporean accent options. Menus and mission instructions are available in English, Spanish, and Simplified Chinese. Practice conversations, phrases, and feedback are in English.

The partner demo features missions at **46 Mott Deli** in Manhattan’s Chinatown and **Ziggle Tofu & Grill** in Flushing, Queens. In demo mode, learners can simulate a staff QR scan to complete a visit and unlock a sample offer in **My coupons**.

## What we learned in the pilot

| Experiment | Demo Day result |
| --- | --- |
| Initial learner interest | 11 of 20 people (55%) volunteered an email address. |
| Real-world follow-through | 13 of 20 people (65%) completed a mission during the pilot. |
| Merchant interest | 3 of 10 businesses (30%) agreed to collaborate. The pilot target was five. |

Learners told us that unexpected replies and embarrassment could still make it difficult to start a conversation. That finding led the team to put AI rehearsal before the in-person mission. The next milestone from Demo Day was to see whether learners return on their own for another mission. Reliable visit verification, merchant incentives, and the economics of partner rewards also need further testing.

*Source — LingoHunt Product Studio Demo Day presentation, experiments and evidence, next steps, and evidence definitions.*

## What’s next

We’re creating more missions for everyday conversations and looking for additional local business partners to host real-world missions and offer rewards to learners.

## Run locally

The local setup below uses Node.js 22 and pnpm. The repo records its pnpm version in [package.json](package.json).

1. Install dependencies from the repository root.

   ```sh
   pnpm install --frozen-lockfile
   ```

2. Create `.env.local` in the repository root. Use your own keys and your Azure Speech resource’s region.

   ```dotenv
   GEMINI_API_KEY=your_gemini_api_key
   AZURE_SPEECH_KEY=your_azure_speech_key
   AZURE_SPEECH_REGION=your_azure_speech_region
   PARTNER_VERIFICATION_MODE=demo
   ```

   Gemini powers transcription, practice, and reflection feedback. Azure Speech powers playback. Set `GEMINI_MODEL` to override the default in [gemini.ts](lib/server/gemini.ts). Keep API keys in `.env.local` or your deployment environment.

3. Start the development server and open [http://localhost:3000](http://localhost:3000). Allow microphone access to try voice practice.

   ```sh
   pnpm dev
   ```

   If PowerShell blocks the `pnpm` script, use `pnpm.cmd install --frozen-lockfile` and `pnpm.cmd dev`.

For the classroom flow, start with **Order a Snack or Drink**. Finish the rehearsal, open the real-world mission, choose **46 Mott Deli**, and complete the checklist. Generate a QR code and select **Simulate staff scan** before completing the mission. The sample coupon appears in **My coupons**.

For staff verification on a deployed server, set `PARTNER_VERIFICATION_MODE=live` and provide `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Set `PARTNER_STAFF_CODES` to a JSON object keyed by mission ID, such as `order-coffee` or `restaurant-recommendation`. Each staff code must be at least 12 characters long.

## Technology

- **App and deployment** — Next.js, React, TypeScript, Tailwind CSS, and Vercel.
- **Voice and feedback** — Google Gemini for transcription, role-play, and feedback. Azure Speech for accent-specific audio.
- **Storage** — The browser keeps progress, reflections, and partner-visit records in local storage and optional mission attachments in IndexedDB. Upstash Redis stores staff QR verification challenges when configured.
- **Mission content** — [Mission catalog](lib/data.ts) and [interface translations](lib/i18n).
