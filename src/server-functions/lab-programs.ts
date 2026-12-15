import { createServerFn } from "@tanstack/react-start";
import { supabase } from "@/integrations/supabase/client";

export type LabProgram = {
  id: string;
  title: string;
  program_text: string;
  created_at: string;
};

export const getLabPrograms = createServerFn({ method: "GET" })
  .validator((_: void) => void 0)
  .handler(async () => {
    const { data, error } = await supabase
      .from("lab_programs")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw new Error(error.message);
    return data as LabProgram[];
  });

export const addLabProgram = createServerFn({ method: "POST" })
  .validator((input: { title: string; program_text: string }) => input)
  .handler(async ({ data }) => {
    const { data: program, error } = await supabase
      .from("lab_programs")
      .insert({ title: data.title, program_text: data.program_text })
      .select()
      .single();

    if (error) throw new Error(error.message);
    return program as LabProgram;
  });

export const updateLabProgram = createServerFn({ method: "POST" })
  .validator((input: { id: string; title: string; program_text: string }) => input)
  .handler(async ({ data }) => {
    const { data: program, error } = await supabase
      .from("lab_programs")
      .update({ title: data.title, program_text: data.program_text })
      .eq("id", data.id)
      .select()
      .single();

    if (error) throw new Error(error.message);
    return program as LabProgram;
  });

export const deleteLabProgram = createServerFn({ method: "POST" })
  .validator((input: { id: string }) => input)
  .handler(async ({ data }) => {
    const { error } = await supabase.from("lab_programs").delete().eq("id", data.id);
    if (error) throw new Error(error.message);
    return { success: true };
  });