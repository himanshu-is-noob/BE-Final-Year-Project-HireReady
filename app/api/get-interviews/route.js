import { supabase } from '@/services/supabaseClient';
import { NextResponse } from 'next/server';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const email = searchParams.get('email');
  const limit = searchParams.get('limit');

  let query = supabase
    .from('Interviews')
    .select('*')
    .eq('userEmail', email)
    .order('created_at', { ascending: false });

  if (limit) query = query.limit(Number(limit));

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ data });
}