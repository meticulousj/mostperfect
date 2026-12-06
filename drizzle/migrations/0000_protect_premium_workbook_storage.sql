CREATE POLICY "Block direct client access to premium workbooks"
ON storage.objects AS RESTRICTIVE FOR ALL TO anon, authenticated
USING (bucket_id <> 'premium-workbooks')
WITH CHECK (bucket_id <> 'premium-workbooks');