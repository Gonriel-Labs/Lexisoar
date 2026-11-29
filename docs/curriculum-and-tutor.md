# LexiSoar · Learning paths and hosted feedback

The integration branch starts with the original UI redesign commit, b22dc06.
On Home and Explore, use **Choose a level** to open the new path. The next
unfinished activity is suggested on Home. Progress shows the selected level's
completion count. Finishing both units unlocks a suggestion to try a sample
at the next level. Any level remains freely selectable.

The new units are short practice with editorial level labels. Before the beta,
review the length, register and expected performance of the upper-level tasks
against the CEFR descriptors. Listening uses browser speech synthesis with an
optional transcript. Speaking retains submitted text in the curriculum and
works with a typed response if browser recognition is unavailable.
Independent practice retains the existing study and review schedules.

## Vercel preview

1. Use a Preview environment with a Supabase database configured for the beta
   and an invited test account. Apply the additive tutor migration to that
   database before enabling the pilot.
2. Set a server-only GROQ_API_KEY for a Groq Free account. Keep
   LEXISOAR_GROQ_ENABLED false in Production. Set it true for Preview only
   after confirming the free plan and the database configuration.
3. Use fictional Writing and Speaking responses. Check consent, reload,
   cached feedback, independent account isolation, and the quota limit.
   Confirm Vercel logs contain timings and token counts without learner text.
4. Review examples and suggestions for invented facts and extra requirements.
   Keep the pilot disabled if these checks fail.

The local direct Groq smoke test completed three synthetic requests in
741–1,036 ms (443–475 total tokens). The model found the off-topic answer
and missing email solution, but assumed an attachment in its example and
asked for more detail in a Speaking response that already satisfied the task.
These results came from direct API calls. Vercel and Supabase were not involved.
The Vercel CLI session was rejected as invalid, so no hosted preview or database
migration was performed.
