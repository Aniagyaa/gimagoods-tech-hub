ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS profile_image text;
ALTER TABLE public.admin_accounts ADD COLUMN IF NOT EXISTS profile_image text;
GRANT UPDATE (profile_image) ON public.profiles TO authenticated;
ALTER TABLE public.profiles ADD CONSTRAINT profiles_image_owner_path CHECK (profile_image IS NULL OR profile_image ~ ('^' || id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$'));
ALTER TABLE public.admin_accounts ADD CONSTRAINT admin_image_owner_path CHECK (profile_image IS NULL OR profile_image ~ ('^' || user_id::text || '/[0-9a-f-]{36}\.(jpg|png|webp)$'));

CREATE OR REPLACE FUNCTION public.can_manage_store_images(_bucket text)
RETURNS boolean LANGUAGE sql STABLE SECURITY INVOKER SET search_path = public
AS $$
 SELECT EXISTS (
   SELECT 1 FROM public.admin_accounts a
   WHERE a.user_id = auth.uid() AND a.status = 'active' AND NOT a.must_change_password
 ) AND CASE _bucket
   WHEN 'product-images' THEN public.has_permission(auth.uid(), 'products.publish')
   WHEN 'category-images' THEN public.has_permission(auth.uid(), 'categories.edit')
   WHEN 'brand-assets' THEN public.has_role(auth.uid(), 'SUPER_ADMIN') AND public.has_permission(auth.uid(), 'website.edit')
   ELSE false END
$$;
REVOKE ALL ON FUNCTION public.can_manage_store_images(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_manage_store_images(text) TO authenticated, service_role;

CREATE POLICY "Visitors view approved storefront images" ON storage.objects
FOR SELECT TO anon, authenticated
USING (bucket_id IN ('product-images', 'category-images', 'brand-assets') AND (storage.foldername(name))[1] = 'approved');
CREATE POLICY "Ready publishers upload storefront images" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id IN ('product-images', 'category-images', 'brand-assets') AND (storage.foldername(name))[1] = 'approved' AND public.can_manage_store_images(bucket_id));
CREATE POLICY "Ready publishers update storefront images" ON storage.objects
FOR UPDATE TO authenticated
USING (bucket_id IN ('product-images', 'category-images', 'brand-assets') AND public.can_manage_store_images(bucket_id))
WITH CHECK (bucket_id IN ('product-images', 'category-images', 'brand-assets') AND (storage.foldername(name))[1] = 'approved' AND public.can_manage_store_images(bucket_id));
CREATE POLICY "Ready publishers delete storefront images" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id IN ('product-images', 'category-images', 'brand-assets') AND public.can_manage_store_images(bucket_id));

CREATE POLICY "Owners read private profile images" ON storage.objects
FOR SELECT TO authenticated
USING (bucket_id = 'profile-images' AND (storage.foldername(name))[1] = auth.uid()::text AND owner_id = auth.uid()::text);
CREATE POLICY "Owners upload private profile images" ON storage.objects
FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'profile-images' AND (storage.foldername(name))[1] = auth.uid()::text AND owner_id = auth.uid()::text AND (
 EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.account_status = 'active')
 OR EXISTS (SELECT 1 FROM public.admin_accounts a WHERE a.user_id = auth.uid() AND a.status = 'active' AND NOT a.must_change_password)
));
CREATE POLICY "Owners delete private profile images" ON storage.objects
FOR DELETE TO authenticated
USING (bucket_id = 'profile-images' AND (storage.foldername(name))[1] = auth.uid()::text AND owner_id = auth.uid()::text);