// src/App.jsx
import React, { useState } from 'react';

function App() {
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

const handleSummarize = async () => {
  // 1. 入力が空（または空白だけ）ならエラーを出してストップ
  if (!text.trim()) {
    setError('要約したい文章を入力してください。')
    return
  }

  // 2. 通信開始：ローディングON・前の結果やエラーをクリア
  setIsLoading(true)
  setError('')
  setSummary('')

  try {
    const apiKey = import.meta.env.VITE_OPENAI_API_KEY

    // 3. OpenAIのChat Completions APIへPOSTリクエストを送る
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content:
              'あなたは優秀な要約アシスタントです。入力された文章の重要なポイントを3つに絞って、わかりやすい箇条書きで要約してください。',
          },
          {
            role: 'user',
            content: text,
          },
        ],
        max_tokens: 500,
        temperature: 0.3,
      }),
    })

    const data = await response.json()

    // HTTPステータスが200番台以外（APIキー間違いや残高不足など）の場合はエラー扱い
    if (!response.ok) {
      throw new Error(data.error?.message || 'APIの呼び出しに失敗しました。')
    }

    // 4. 返ってきた要約テキストを取り出して画面に反映
    const resultText = data.choices?.[0]?.message?.content?.trim() || ''
    setSummary(resultText)
  } catch (err) {
    setError(err.message || 'エラーが発生しました。時間をおいて再度お試しください。')
  } finally {
    // 5. 成功でも失敗でも、最後にローディング表示を解除
    setIsLoading(false)
  }
}

  return (
    <div className="container">
      <h1>AI要約アプリ</h1>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="ここに要約したい文章を入力してください..."
      />
      <button onClick={handleSummarize} disabled={isLoading}>
        {isLoading ? '要約中...' : '要約する'}
      </button>
      {error && <div className="error">{error}</div>}
      {summary && (
        <div className="summary">
          <h2>要約結果：</h2>
          <p>{summary}</p>
        </div>
      )}
    </div>
  );
}

export default App;