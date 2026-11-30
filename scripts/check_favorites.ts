import { supabase } from '../src/services/supabase';

async function checkFavorites() {
  const { data, error } = await supabase.from('favorites').select('*').limit(1);
  console.log('Favorites select result:', data, 'error:', error);
}

checkFavorites();
