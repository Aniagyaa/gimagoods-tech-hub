ALTER POLICY "Visitors submit contact messages"
ON public.contact_submissions
TO anon, authenticated
WITH CHECK (
  char_length(btrim(full_name)) BETWEEN 2 AND 100
  AND char_length(email) BETWEEN 3 AND 255
  AND email = btrim(email)
  AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  AND char_length(btrim(phone)) BETWEEN 7 AND 25
  AND phone ~ '^\+?[0-9 ()-]+$'
  AND char_length(btrim(subject)) BETWEEN 2 AND 150
  AND char_length(btrim(message)) BETWEEN 10 AND 5000
);
REVOKE INSERT ON public.contact_submissions FROM anon, authenticated;
GRANT INSERT (full_name, email, phone, subject, message)
ON public.contact_submissions TO anon, authenticated;