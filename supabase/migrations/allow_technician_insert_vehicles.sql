-- Migration: Allow Technician to insert vehicles
-- Reason: Auto-create vehicles from maintenance records

-- Drop old policy
DROP POLICY IF EXISTS "Only admin can insert/update/delete vehicles" ON public.vehicles;

-- Create new policies
CREATE POLICY "Admin and technician can insert vehicles"
  ON public.vehicles FOR INSERT
  WITH CHECK (public.get_my_role() IN ('admin', 'technician'));

CREATE POLICY "Only admin can update vehicles"
  ON public.vehicles FOR UPDATE
  USING (public.get_my_role() = 'admin');

CREATE POLICY "Only admin can delete vehicles"
  ON public.vehicles FOR DELETE
  USING (public.get_my_role() = 'admin');

