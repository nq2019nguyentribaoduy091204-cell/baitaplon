import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { useSelector } from 'react-redux';
import axios from 'axios';

// Có thể lấy key miễn phí tại aistudio.google.com, nếu để trống vẫn chạy chế độ gợi ý thông minh
const GEMINI_KEY = '';

export default function AiAssistantScreen() {
  const books = useSelector((s) => s.books.items);
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const askAI = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    const catalog = books.map((b) => `- ${b.title} (${b.author}, ${b.price}đ)`).join('\n');

    try {
      if (!GEMINI_KEY) throw new Error('NO_KEY');
      const res = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_KEY}`,
        {
          contents: [{
            parts: [{ text: `Bạn là trợ lý nhà sách. Chỉ gợi ý sách từ danh sách này:\n${catalog}\n\nKhách hỏi: ${prompt}` }],
          }],
        }
      );
      setAnswer(res.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Không có phản hồi.');
    } catch {
      const kw = prompt.toLowerCase();
      const matched = books.filter((b) => (b.title + ' ' + b.author).toLowerCase().includes(kw)).slice(0, 3);
      setAnswer(
        matched.length
          ? 'Gợi ý phù hợp trong kho:\n' + matched.map((b) => `• ${b.title} (${b.author}) — ${Number(b.price).toLocaleString()} đ`).join('\n')
          : 'Gợi ý 3 cuốn nổi bật nhất hiện tại:\n' + books.slice(0, 3).map((b) => `• ${b.title} — ${Number(b.price).toLocaleString()} đ`).join('\n')
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Trợ lý AI chọn sách</Text>
      <TextInput
        style={styles.input}
        placeholder="Nhập nhu cầu (ví dụ: tìm sách hay, giá rẻ...)"
        value={prompt}
        onChangeText={setPrompt}
      />
      <Pressable style={styles.btn} onPress={askAI}>
        <Text style={styles.btnText}>Hỏi AI ngay</Text>
      </Pressable>
      {loading && <ActivityIndicator style={{ marginTop: 12 }} size="large" color="#0F766E" />}
      {!!answer && <Text style={styles.reply}>{answer}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16, gap: 12 },
  title: { fontSize: 20, fontWeight: '700' },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  btn: { backgroundColor: '#0F766E', padding: 12, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
  reply: { backgroundColor: '#FFF', padding: 14, borderRadius: 8, lineHeight: 22, borderWidth: 1, borderColor: '#CBD5E1' },
});