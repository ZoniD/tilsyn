import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://ufdkawarrspmgzfrixnw.supabase.co'
const supabaseKey = 'sb_publishable_zbdrROxE7UOoax3RJZiF1w_8osp88Td'

export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: { persistSession: false },
})
