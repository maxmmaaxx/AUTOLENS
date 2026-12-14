export async function OPTIONS() {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function POST(request) {
  const corsHeaders = {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
  };

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return new Response(
      JSON.stringify({ error: '伺服器尚未設定 GEMINI_API_KEY 環境變數' }),
      { status: 500, headers: corsHeaders }
    );
  }

  try {
    const body = await request.json();
    const model = body?.model || 'gemini-3-flash-preview';
    const payload = body?.payload;

    if (!payload) {
      return new Response(
        JSON.stringify({ error: '缺少請求內容 payload' }),
        { status: 400, headers: corsHeaders }
      );
    }

    const googleUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`;
    const googleRes = await fetch(googleUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const data = await googleRes.json();
    return new Response(JSON.stringify(data), {
      status: googleRes.status,
      headers: corsHeaders,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err?.message || '代理伺服器連線失敗' }),
      { status: 500, headers: corsHeaders }
    );
  }
}