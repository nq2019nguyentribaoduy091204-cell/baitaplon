import React, { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { addBook, deleteBook, fetchBooks, updateBook } from './booksSlice';

export default function AdminBooksScreen() {
  const dispatch = useDispatch();
  const books = useSelector((s) => s.books.items);
  const status = useSelector((s) => s.books.status);
  const deletingId = useSelector((s) => s.books.deletingId);

  useEffect(() => {
    if (status === 'idle') dispatch(fetchBooks());
  }, [status, dispatch]);

  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [price, setPrice] = useState('');
  const [editing, setEditing] = useState(null);

  const handleSave = async () => {
    if (!title.trim() || !price) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập tên sách và giá.');
      return;
    }
    try {
      if (editing) {
        await dispatch(updateBook({ ...editing, title, author: author || editing.author, price: Number(price) })).unwrap();
        Alert.alert('Thành công', 'Đã cập nhật sách!');
      } else {
        await dispatch(
          addBook({
            title,
            author: author || 'Tác giả mới',
            price: Number(price),
            coverUrl: 'https://picsum.photos/200/300',
          })
        ).unwrap();
        Alert.alert('Thành công', 'Đã thêm sách mới lên MockAPI!');
      }
      setTitle('');
      setAuthor('');
      setPrice('');
      setEditing(null);
    } catch (err) {
      Alert.alert('Lỗi', String(err.message || err));
    }
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Tên sách" value={title} onChangeText={setTitle} />
      <TextInput style={styles.input} placeholder="Tác giả" value={author} onChangeText={setAuthor} />
      <TextInput style={styles.input} placeholder="Giá (VNĐ)" keyboardType="numeric" value={price} onChangeText={setPrice} />
      <Pressable style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveText}>{editing ? 'Lưu cập nhật' : '+ Thêm sách mới'}</Text>
      </Pressable>
      {editing && (
        <Pressable onPress={() => { setEditing(null); setTitle(''); setAuthor(''); setPrice(''); }}>
          <Text style={styles.cancel}>Hủy sửa</Text>
        </Pressable>
      )}

      <FlatList
        data={books}
        keyExtractor={(b) => String(b.id)}
        renderItem={({ item }) => (
          <View style={styles.row}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>{item.title}</Text>
              <Text style={{ color: '#0F766E' }}>
                {(Number(item.price) < 1000 ? Number(item.price) * 1000 : Number(item.price)).toLocaleString('vi-VN')} đ
              </Text>
            </View>
            <Pressable onPress={() => { setEditing(item); setTitle(item.title); setAuthor(item.author || ''); setPrice(String(item.price)); }}>
              <Text style={styles.edit}>Sửa</Text>
            </Pressable>
            <Pressable disabled={deletingId === item.id} onPress={() => dispatch(deleteBook(item.id))}>
              <Text style={styles.del}>{deletingId === item.id ? 'Đang xóa...' : 'Xóa'}</Text>
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12, backgroundColor: '#F1F5F9' },
  input: { backgroundColor: '#FFF', padding: 10, borderRadius: 8, marginBottom: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  saveBtn: { backgroundColor: '#0F766E', padding: 12, borderRadius: 8, alignItems: 'center', marginBottom: 8 },
  saveText: { color: '#FFF', fontWeight: '700' },
  cancel: { textAlign: 'center', color: '#64748B', marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#FFF', padding: 12, borderRadius: 8, marginBottom: 8 },
  edit: { color: '#1D4ED8', fontWeight: '600' },
  del: { color: '#DC2626', fontWeight: '600' },
});