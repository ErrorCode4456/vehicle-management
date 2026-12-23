-- Allow technician to update vehicle status
-- Drop existing policies
DROP POLICY IF EXISTS "Only admin can update/delete vehicles" ON public.vehicles;
DROP POLICY IF EXISTS "Only admin can delete vehicles" ON public.vehicles;

-- Create new policy allowing both admin and technician to update
CREATE POLICY "Admin and technician can update vehicles"
  ON public.vehicles FOR UPDATE
  USING (public.get_my_role() IN ('admin', 'technician'));

-- Create delete policy admin-only
CREATE POLICY "Only admin can delete vehicles"
  ON public.vehicles FOR DELETE
  USING (public.get_my_role() = 'admin');
