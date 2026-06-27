import { supabase } from '@/services/supabaseClient';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const body = await req.json();
    
    const { data, error } = await supabase
      .from('Experiences')
      .insert([body]);

    if (error) throw error;

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error('Save experience error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}