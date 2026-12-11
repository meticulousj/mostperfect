# Architecture rules
- Premium workbook files live only in private Cloud storage and are streamed by an authenticated function that checks server-recorded paid purchases on every download; never serve copies from public assets or expose reusable file URLs.
- Keep the workbook download request handler separate from its Cloud adapter so authorization rules can be tested without live credentials.
- Keep primary and footer navigation in one shared registry so links stay consistent across the app.