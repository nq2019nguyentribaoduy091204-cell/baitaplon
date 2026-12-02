import { TamaguiProvider, YStack, XStack, Button, H3 } from 'tamagui';
import tamaguiConfig from './src/tamagui.config';
import React, { useEffect, useRef } from 'react';
import {
  ActivityIndicator, Alert, Animated, FlatList, Image, Pressable,
  ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View,
} from 'react-native';
import { configureStore } from '@reduxjs/toolkit';
import { Provider, useDispatch, useSelector } from 'react-redux';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import booksReducer, { fetchBooks, selectFilteredBooks, setSearchQuery } from './src/booksSlice';
import cartReducer, {
  addToCart, applyDiscount, decreaseQty, increaseQty,
  loadCart, removeFromCart, selectCartSummary,
} from './src/cartSlice';
import userReducer, { loadUserData, toggleFavorite } from './src/userSlice';
import AdminBooksScreen from './src/AdminBooksScreen';
import AiAssistantScreen from './src/AiAssistantScreen';
import {
  CheckoutScreen, FavoritesScreen, LoginScreen,
  OrdersScreen, ProfileScreen, RegisterScreen,
} from './src/ExtraScreens';

const store = configureStore({
  reducer: { books: booksReducer, cart: cartReducer, user: userReducer },
});

const getBookCover = (item) => {
  const url = item?.coverUrl || item?.image || item?.avatar || '';
  if (url.startsWith('http') && !url.includes('cloudflare-ipfs') && !url.includes('loremflickr')) {
    return url;
  }
  return `https://picsum.photos/seed/book-${item?.id || 1}/240/320`;
}; 
const formatVND = (p) => {
  const n = Number(p) || 0;
  const vnd = n > 0 && n < 1000 ? n * 1000 : n;
  return vnd.toLocaleString('vi-VN') + ' đ';
};
function HomeScreen({ navigation }) {
  const dispatch = useDispatch();
  const books = useSelector(selectFilteredBooks);
  const { status, error, searchQuery } = useSelector((s) => s.books);
  const { width } = useWindowDimensions();
  const numColumns = width >= 900 ? 4 : width >= 600 ? 3 : 2;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (status === 'idle') dispatch(fetchBooks());
  }, [status, dispatch]);

  useEffect(() => {
    if (status === 'succeeded') {
      Animated.timing(fadeAnim, { toValue: 1, duration: 450, useNativeDriver: true }).start();
    }
  }, [status, fadeAnim]);

  if (status === 'loading') return <ActivityIndicator style={{ flex: 1 }} size="large" />;
  if (status === 'failed') return <Text style={styles.center}>Lỗi: {error}</Text>;

  return (
    <View style={{ flex: 1, backgroundColor: '#F1F5F9' }}>
      <TextInput
        style={styles.search}
        placeholder="Tìm tên sách hoặc tác giả..."
        value={searchQuery}
        onChangeText={(t) => dispatch(setSearchQuery(t))}
      />
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <FlatList
          key={numColumns}
          numColumns={numColumns}
          data={books}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingHorizontal: 10, paddingBottom: 20, gap: 10 }}
          columnWrapperStyle={{ gap: 10 }}
          renderItem={({ item }) => (
            <Pressable style={styles.card} onPress={() => navigation.navigate('BookDetail', { book: item })}>
              <Image source={{ uri: getBookCover(item) }} style={styles.img} resizeMode="cover" />
              <Text numberOfLines={2} style={styles.title}>{item.title}</Text>
              <Text style={styles.price}>{formatVND(item.price)} đ</Text>
              <Pressable style={styles.btn} onPress={() => dispatch(addToCart(item))}>
                <Text style={styles.btnText}>+ Giỏ hàng</Text>
              </Pressable>
            </Pressable>
          )}
        />
      </Animated.View>
    </View>
  );
}

function BookDetailScreen({ route }) {
  const { book } = route.params;
  const dispatch = useDispatch();
  const favIds = useSelector((s) => s.user.favoriteIds);
  const isFav = favIds.includes(String(book.id));
  const { width } = useWindowDimensions();
  const isWide = width >= 650;

  return (
    <ScrollView contentContainerStyle={{ padding: 16 }}>
      <YStack flexDirection={isWide ? 'row' : 'column'} gap="$4">
        <Image
          source={{ uri: getBookCover(book) }}
          resizeMode="cover"
          style={isWide ? { width: 240, height: 320, borderRadius: 10 } : { width: '100%', height: 260, borderRadius: 10 }}
        />
        <YStack flex={1} gap="$3">
          <H3>{book.title}</H3>
          <Text style={{ color: '#64748B' }}>Tác giả: {book.author}</Text>
          <Text style={{ fontSize: 20, fontWeight: '700', color: '#0F766E' }}>
            {formatVND(book.price)} đ
          </Text>
          <XStack gap="$2" flexWrap="wrap">
            <Button theme="active" backgroundColor="#0F766E" color="#FFF" onPress={() => { dispatch(addToCart(book)); Alert.alert('Đã thêm', book.title); }}>
              Thêm vào giỏ hàng
            </Button>
            <Button
              backgroundColor={isFav ? '#DC2626' : '#64748B'}
              color="#FFF"
              onPress={() => dispatch(toggleFavorite(book.id))}
            >
              {isFav ? '♥ Đã thích' : '♡ Yêu thích'}
            </Button>
          </XStack>
        </YStack>
      </YStack>
    </ScrollView>
  );
}

function CartScreen({ navigation }) {
  const dispatch = useDispatch();
  const items = useSelector((s) => s.cart.items);
  const summary = useSelector(selectCartSummary);

  return (
    <View style={{ flex: 1, padding: 12, backgroundColor: '#F1F5F9' }}>
      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        ListEmptyComponent={<Text style={styles.center}>Giỏ hàng đang trống</Text>}
        renderItem={({ item }) => (
          <View style={styles.cartRow}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '600' }}>{item.title}</Text>
              <Text style={{ color: '#0F766E' }}>{formatVND(item.price)} đ</Text>
            </View>
            <Pressable style={styles.qtyBtn} onPress={() => dispatch(decreaseQty(item.id))}><Text>-</Text></Pressable>
            <Text style={{ marginHorizontal: 8 }}>{item.quantity}</Text>
            <Pressable style={styles.qtyBtn} onPress={() => dispatch(increaseQty(item.id))}><Text>+</Text></Pressable>
            <Pressable onPress={() => dispatch(removeFromCart(item.id))}><Text style={{ color: 'red', marginLeft: 10 }}>Xóa</Text></Pressable>
          </View>
        )}
      />
      <Pressable style={styles.coupon} onPress={() => dispatch(applyDiscount('BOOK10'))}>
        <Text>Áp mã giảm giá BOOK10 (-10%)</Text>
      </Pressable>
      <View style={styles.summary}>
        <Text>Tạm tính: {summary.subtotal.toLocaleString()} đ</Text>
        <Text>Giảm giá: -{summary.discount.toLocaleString()} đ</Text>
        <Text>Phí ship: {summary.shipping.toLocaleString()} đ</Text>
        <Text style={{ fontWeight: '700', fontSize: 16, marginTop: 4 }}>Tổng: {summary.total.toLocaleString()} đ</Text>
        <Pressable
          style={[styles.btn, { marginTop: 10, opacity: items.length ? 1 : 0.5 }]}
          disabled={!items.length}
          onPress={() => navigation.navigate('Checkout')}
        >
          <Text style={styles.btnText}>Tiến hành đặt hàng</Text>
        </Pressable>
      </View>
    </View>
  );
}

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function MainTabs() {
  const { itemCount } = useSelector(selectCartSummary);
  const user = useSelector((s) => s.user.user);
  const isAdmin = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarActiveTintColor: '#0F766E',
        tabBarIcon: ({ color, size }) => {
          const icons = {
            Home: 'book-outline',
            Cart: 'cart-outline',
            AI: 'sparkles-outline',
            Admin: 'construct-outline',
            Orders: 'receipt-outline',
            Profile: 'person-outline',
          };
          return <Ionicons name={icons[route.name]} size={size} color={color} />;
        },
      })}
    >
      {isAdmin ? (
        <>
          <Tab.Screen name="Admin" component={AdminBooksScreen} options={{ title: 'Quản lý sách' }} />
          <Tab.Screen name="Orders" component={OrdersScreen} options={{ title: 'Đơn hàng' }} />
          <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Tài khoản' }} />
        </>
      ) : (
        <>
          <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'Nhà sách' }} />
          <Tab.Screen name="Cart" component={CartScreen} options={{ title: 'Giỏ hàng', tabBarBadge: itemCount > 0 ? itemCount : undefined }} />
          <Tab.Screen name="AI" component={AiAssistantScreen} options={{ title: 'Trợ lý AI' }} />
          <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'Tài khoản' }} />
        </>
      )}
    </Tab.Navigator>
  );
}

function RootApp() {
  const dispatch = useDispatch();
  useEffect(() => {
    dispatch(loadCart());
    dispatch(loadUserData());
  }, [dispatch]);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Main" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: 'Chi tiết sách' }} />
        <Stack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Xác nhận đặt hàng' }} />
        <Stack.Screen name="Orders" component={OrdersScreen} options={{ title: 'Lịch sử đơn hàng' }} />
        <Stack.Screen name="Favorites" component={FavoritesScreen} options={{ title: 'Sách yêu thích' }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ title: 'Đăng nhập' }} />
        <Stack.Screen name="Register" component={RegisterScreen} options={{ title: 'Đăng ký' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <TamaguiProvider config={tamaguiConfig} defaultTheme="light">
        <RootApp />
      </TamaguiProvider>
    </Provider>
  );
}

const styles = StyleSheet.create({
  center: { textAlign: 'center', marginTop: 40, color: '#64748B' },
  search: { backgroundColor: '#FFF', margin: 10, padding: 10, borderRadius: 8, borderWidth: 1, borderColor: '#CBD5E1' },
  card: { flex: 1, backgroundColor: '#FFF', padding: 10, borderRadius: 8 },
  img: { width: '100%', height: 140, borderRadius: 6, marginBottom: 6, backgroundColor: '#E2E8F0' },
  title: { fontWeight: '600', fontSize: 14, minHeight: 34 },
  price: { color: '#0F766E', fontWeight: '700', marginVertical: 4 },
  btn: { backgroundColor: '#0F766E', padding: 10, borderRadius: 6, alignItems: 'center' },
  btnText: { color: '#FFF', fontWeight: '600' },
  cartRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF', padding: 10, borderRadius: 8, marginBottom: 8 },
  qtyBtn: { borderWidth: 1, borderColor: '#CBD5E1', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 4 },
  coupon: { backgroundColor: '#E2E8F0', padding: 10, borderRadius: 6, alignItems: 'center', marginVertical: 8 },
  summary: { backgroundColor: '#FFF', padding: 12, borderRadius: 8 },
});