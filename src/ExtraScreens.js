import React, { useState } from 'react';
import { Alert, FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { clearCart, selectCartSummary } from './cartSlice';
import {
  addOrder, login, logout, register,
  selectFavoriteBooks, toggleFavorite, updateOrderStatus,
} from './userSlice';

// 1. Màn hình Tài khoản (Profile)
export function ProfileScreen({ navigation }) {
  const dispatch = useDispatch();
  const { user, orders, favoriteIds } = useSelector((s) => s.user);
  const currentEmail = user?.email || 'guest';
  const myOrderCount = user?.role === 'admin'
    ? orders.length
    : orders.filter((o) => o.userEmail === currentEmail).length;

  return (
    <View style={styles.container}>
      <View style={styles.box}>
        <Text style={styles.title}>{user ? user.name : 'Khách chưa đăng nhập'}</Text>
        <Text style={styles.sub}>{user ? `${user.email} (${user.role})` : 'Đăng nhập để lưu thông tin đơn hàng'}</Text>
      </View>

      <Pressable style={styles.menu} onPress={() => navigation.navigate('Orders')}>
        <Text style={styles.menuText}>Lịch sử đơn hàng ({myOrderCount})</Text>
      </Pressable>
      <Pressable style={styles.menu} onPress={() => navigation.navigate('Favorites')}>
        <Text style={styles.menuText}>Sách yêu thích ({favoriteIds.length})</Text>
      </Pressable>

      {user ? (
        <Pressable style={styles.logoutBtn} onPress={() => dispatch(logout())}>
          <Text style={styles.logoutText}>Đăng xuất</Text>
        </Pressable>
      ) : (
        <Pressable style={styles.btn} onPress={() => navigation.navigate('Login')}>
          <Text style={styles.btnText}>Đăng nhập / Đăng ký</Text>
        </Pressable>
      )}
    </View>
  );
}

// 2. Màn hình Đăng nhập (Login)
export function LoginScreen({ navigation }) {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.user.users);
  const [email, setEmail] = useState('admin@book.vn');
  const [password, setPassword] = useState('123456');

  const handleLogin = () => {
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password);
    if (!found) return Alert.alert('Lỗi', 'Sai email hoặc mật khẩu');
    dispatch(login(found));
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sub}>Tài khoản Admin: admin@book.vn / 123456</Text>
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Mật khẩu" secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable style={styles.btn} onPress={handleLogin}><Text style={styles.btnText}>Đăng nhập</Text></Pressable>
      <Pressable onPress={() => navigation.navigate('Register')}>
        <Text style={styles.link}>Chưa có tài khoản? Đăng ký ngay</Text>
      </Pressable>
    </View>
  );
}

// 3. Màn hình Đăng ký (Register)
export function RegisterScreen({ navigation }) {
  const dispatch = useDispatch();
  const users = useSelector((s) => s.user.users);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = () => {
    if (!name.trim() || !email.trim() || password.length < 6) {
      return Alert.alert('Lỗi', 'Nhập đủ tên, email và mật khẩu từ 6 ký tự.');
    }
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      return Alert.alert('Lỗi', 'Email đã tồn tại.');
    }
    dispatch(register({ id: String(Date.now()), name, email: email.trim(), password, role: 'customer' }));
    navigation.popToTop();
  };

  return (
    <View style={styles.container}>
      <TextInput style={styles.input} placeholder="Họ và tên" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
      <TextInput style={styles.input} placeholder="Mật khẩu (>= 6 ký tự)" secureTextEntry value={password} onChangeText={setPassword} />
      <Pressable style={styles.btn} onPress={handleRegister}><Text style={styles.btnText}>Tạo tài khoản</Text></Pressable>
    </View>
  );
}

// 4. Màn hình Xác nhận đặt hàng (Checkout)
export function CheckoutScreen({ navigation }) {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.cart.items);
  const user = useSelector((s) => s.user.user);
  const summary = useSelector(selectCartSummary);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');

  const handleConfirm = () => {
    if (!name.trim() || !phone.trim() || !address.trim()) {
      return Alert.alert('Thiếu thông tin', 'Nhập đủ tên, SĐT và địa chỉ nhận hàng.');
    }
    dispatch(addOrder({
      userEmail: user?.email || 'guest',
      customerName: name,
      phone,
      address,
      items,
      total: summary.total,
    }));
    dispatch(clearCart());
    Alert.alert('Đặt hàng thành công!');
    navigation.replace('Orders');
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Thông tin nhận hàng</Text>
      <TextInput style={styles.input} placeholder="Họ và tên" value={name} onChangeText={setName} />
      <TextInput style={styles.input} placeholder="Số điện thoại" keyboardType="phone-pad" value={phone} onChangeText={setPhone} />
      <TextInput style={styles.input} placeholder="Địa chỉ giao hàng" value={address} onChangeText={setAddress} />
      <Text style={{ fontWeight: '700', color: '#0F766E', fontSize: 16 }}>
        Tổng thanh toán: {summary.total.toLocaleString('vi-VN')} đ ({summary.itemCount} cuốn)
      </Text>
      <Pressable style={styles.btn} onPress={handleConfirm}><Text style={styles.btnText}>Xác nhận đặt hàng</Text></Pressable>
    </ScrollView>
  );
}

// 5. Màn hình Lịch sử đơn hàng (Orders) — Lọc theo tài khoản + Admin duyệt đơn
export function OrdersScreen() {
  const dispatch = useDispatch();
  const orders = useSelector((s) => s.user.orders);
  const user = useSelector((s) => s.user.user);
  const isAdmin = user?.role === 'admin';
  const currentEmail = user?.email || 'guest';
  const visibleOrders = isAdmin ? orders : orders.filter((o) => o.userEmail === currentEmail);

  return (
    <FlatList
      style={styles.container}
      data={visibleOrders}
      keyExtractor={(o) => o.id}
      ListEmptyComponent={<Text style={styles.empty}>Chưa có đơn hàng nào</Text>}
      renderItem={({ item }) => (
        <View style={styles.box}>
          <Text style={styles.title}>{item.id} • {item.status}</Text>
          <Text style={styles.sub}>Người nhận: {item.customerName} ({item.phone})</Text>
          <Text style={styles.sub}>Tài khoản: {item.userEmail || 'guest'} • {item.createdAt}</Text>
          <Text style={{ color: '#0F766E', fontWeight: '700', marginTop: 4 }}>
            Tổng tiền: {Number(item.total).toLocaleString('vi-VN')} đ
          </Text>

          {isAdmin && (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Pressable
                style={{ backgroundColor: '#0284C7', padding: 8, borderRadius: 6 }}
                onPress={() => dispatch(updateOrderStatus({ id: item.id, status: 'Đang giao' }))}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '600' }}>Giao hàng</Text>
              </Pressable>
              <Pressable
                style={{ backgroundColor: '#0F766E', padding: 8, borderRadius: 6 }}
                onPress={() => dispatch(updateOrderStatus({ id: item.id, status: 'Hoàn thành' }))}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '600' }}>Hoàn thành</Text>
              </Pressable>
              <Pressable
                style={{ backgroundColor: '#DC2626', padding: 8, borderRadius: 6 }}
                onPress={() => dispatch(updateOrderStatus({ id: item.id, status: 'Đã hủy' }))}
              >
                <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '600' }}>Hủy đơn</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}
    />
  );
}

// 6. Màn hình Sách yêu thích (Favorites)
export function FavoritesScreen({ navigation }) {
  const dispatch = useDispatch();
  const favBooks = useSelector(selectFavoriteBooks);
  return (
    <FlatList
      style={styles.container}
      data={favBooks}
      keyExtractor={(b) => String(b.id)}
      ListEmptyComponent={<Text style={styles.empty}>Chưa có sách yêu thích nào</Text>}
      renderItem={({ item }) => (
        <View style={[styles.box, { flexDirection: 'row', alignItems: 'center' }]}>
          <Pressable style={{ flex: 1 }} onPress={() => navigation.navigate('BookDetail', { book: item })}>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={{ color: '#0F766E' }}>
              {(Number(item.price) < 1000 ? Number(item.price) * 1000 : Number(item.price)).toLocaleString('vi-VN')} đ
            </Text>
          </Pressable>
          <Pressable onPress={() => dispatch(toggleFavorite(item.id))}>
            <Text style={{ color: '#DC2626', fontWeight: '600' }}>Bỏ thích</Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 14, gap: 10, backgroundColor: '#F1F5F9' },
  box: { backgroundColor: '#FFF', padding: 14, borderRadius: 8, marginBottom: 8 },
  title: { fontWeight: '700', fontSize: 16, color: '#0F172A' },
  sub: { color: '#64748B', marginTop: 2 },
  menu: { backgroundColor: '#FFF', padding: 14, borderRadius: 8 },
  menuText: { fontWeight: '600', fontSize: 15 },
  input: { backgroundColor: '#FFF', padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  btn: { backgroundColor: '#0F766E', padding: 14, borderRadius: 8, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '700' },
  logoutBtn: { backgroundColor: '#FEE2E2', padding: 14, borderRadius: 8, alignItems: 'center' },
  logoutText: { color: '#DC2626', fontWeight: '700' },
  link: { color: '#0F766E', textAlign: 'center', fontWeight: '600', marginTop: 6 },
  empty: { textAlign: 'center', marginTop: 40, color: '#64748B' },
});