
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://anlezgcbjtmesizdezxb.supabase.co";
const supabaseKey = "sb_publishable_d2IjePsZfmdUc8cDKhPuzQ_WgjtUFC9";

export const supabase = createClient(supabaseUrl, supabaseKey);
