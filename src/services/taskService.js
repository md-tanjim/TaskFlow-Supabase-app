const TASK_COLUMNS = 'id, title, description, created_at'

async function getSupabaseClient() {
  const { supabase } = await import('../utils/supabase.js')
  return supabase
}

export async function listTasks() {
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('tasks')
    .select(TASK_COLUMNS)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data ?? []
}

export async function createTask({ title, description }) {
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('tasks')
    .insert({ title, description })
    .select(TASK_COLUMNS)
    .single()

  if (error) throw error
  return data
}

export async function updateTask(id, { title, description }) {
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('tasks')
    .update({ title, description })
    .eq('id', id)
    .select(TASK_COLUMNS)
    .single()

  if (error) throw error
  return data
}

export async function deleteTask(id) {
  const supabase = await getSupabaseClient()
  const { data, error } = await supabase
    .from('tasks')
    .delete()
    .eq('id', id)
    .select('id')
    .maybeSingle()

  if (error) throw error
  if (!data) {
    throw new Error('No task was deleted. Check that the task still exists and your Supabase DELETE/SELECT policies allow this operation.')
  }

  return data.id
}
