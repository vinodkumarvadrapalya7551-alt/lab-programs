import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

export type LabPdf = {
  id: string;
  title: string;
  file_path: string;
  file_size: number;
  uploaded_by: string | null;
  created_at: string;
};

export const getLabPdfs = createServerFn({ method: "GET" })
  .validator((_: void) => void 0)
  .handler(async () => {
    const { data, error } = await supabase
      .from("lab_pdfs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data as LabPdf[];
  });

export const addLabPdf = createServerFn({ method: "POST" })
  .validator((input: { title: string; file_path: string; file_size: number; uploaded_by: string | null }) => input)
  .handler(async ({ data }) => {
    const { data: pdf, error } = await supabase
      .from("lab_pdfs")
      .insert({ 
        title: data.title, 
        file_path: data.file_path, 
        file_size: data.file_size,
        uploaded_by: data.uploaded_by
      })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return pdf as LabPdf;
  });

export const deleteLabPdf = createServerFn({ method: "POST" })
  .validator((input: { id: string; file_path: string }) => input)
  .handler(async ({ data }) => {
    // Delete from storage
    const { error: storageError } = await supabase.storage
      .from("lab-pdfs")
      .remove([data.file_path]);
    
    if (storageError) console.warn("Storage delete warning:", storageError.message);

    // Delete from database
    const { error } = await supabase.from("lab_pdfs").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });

export const getPdfPublicUrl = createServerFn({ method: "POST" })
  .validator((input: { file_path: string }) => input)
  .handler(async ({ data }) => {
    const { data: urlData } = supabase.storage
      .from("lab-pdfs")
      .getPublicUrl(data.file_path);
    return urlData.publicUrl;
  });