import { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import { ShoppingCart, ChefHat, Utensils } from 'lucide-react';

const socket = io.connect("http://localhost:5000");

export default function App() {
  const [view, setView] = useState('POS');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [kitchenOrders, setKitchenOrders] = useState([]);

  useEffect(() => {
    axios.get('http://localhost:5000/api/products')
      .then(res => setProducts(res.data))
      .catch(err => console.error(err));

    socket.on('new_order', (data) => {
      setKitchenOrders((prev) => [...prev, data]);
    });

    return () => socket.off('new_order');
  }, []);

  const addToCart = (product) => {
    const exist = cart.find(x => x.ProductID === product.ProductID);
    if (exist) {
      setCart(cart.map(x => x.ProductID === product.ProductID ? { ...exist, quantity: exist.quantity + 1 } : x));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const totalAmount = cart.reduce((sum, item) => sum + (item.Price * item.quantity), 0);

  const sendToKitchen = async () => {
    if (cart.length === 0) return;
    try {
      await axios.post('http://localhost:5000/api/orders', {
        tableName: "Bàn 05",
        items: cart,
        total: totalAmount
      });
      setCart([]);
      alert("✅ Đã gửi xuống bếp!");
    } catch (error) {
      alert("Lỗi gửi đơn!");
    }
  };

  return (
    <div className="h-screen w-full flex flex-col bg-gray-100 font-sans">
      <div className="bg-slate-800 text-white p-4 flex justify-between items-center">
        <h1 className="font-bold text-xl text-orange-500">GOAT POS (MVP)</h1>
        <div className="space-x-4">
          <button onClick={() => setView('POS')} className={`px-4 py-2 rounded ${view==='POS'?'bg-orange-600':'bg-slate-700'}`}>Thu Ngân</button>
          <button onClick={() => setView('KITCHEN')} className={`px-4 py-2 rounded ${view==='KITCHEN'?'bg-blue-600':'bg-slate-700'}`}>Nhà Bếp ({kitchenOrders.length})</button>
        </div>
      </div>

      {view === 'POS' && (
        <div className="flex flex-1 overflow-hidden">
          <div className="flex-1 p-6 overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Utensils /> Thực đơn món Dê</h2>
            <div className="grid grid-cols-3 gap-4">
              {products.map(pro => (
                <div key={pro.ProductID} onClick={() => addToCart(pro)} 
                     className="bg-white p-4 rounded-xl shadow hover:shadow-lg cursor-pointer border hover:border-orange-500 transition">
                  <img src={pro.ImageURL} className="h-32 w-full object-cover rounded-lg mb-2" />
                  <h3 className="font-bold text-slate-800">{pro.ProductName}</h3>
                  <p className="text-orange-600 font-bold">{pro.Price.toLocaleString()} đ</p>
                </div>
              ))}
            </div>
          </div>
          <div className="w-96 bg-white border-l p-6 flex flex-col shadow-xl">
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><ShoppingCart /> Bàn số 05</h2>
            <div className="flex-1 overflow-y-auto space-y-3">
              {cart.map((item, idx) => (
                <div key={idx} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-bold">{item.ProductName}</div>
                    <div className="text-sm text-gray-500">{item.Price.toLocaleString()} x {item.quantity}</div>
                  </div>
                  <div className="font-bold text-orange-600">{(item.Price * item.quantity).toLocaleString()}</div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 mt-4">
              <div className="flex justify-between text-xl font-bold mb-4">
                <span>Tổng cộng:</span>
                <span className="text-orange-600">{totalAmount.toLocaleString()} đ</span>
              </div>
              <button onClick={sendToKitchen} className="w-full bg-orange-600 hover:bg-orange-700 text-white py-4 rounded-xl font-bold text-lg shadow-lg transition">GỬI BẾP</button>
            </div>
          </div>
        </div>
      )}

      {view === 'KITCHEN' && (
        <div className="flex-1 bg-slate-900 p-6 overflow-y-auto text-white">
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2"><ChefHat className="text-orange-500"/> Màn hình Bếp (KDS)</h2>
          <div className="grid grid-cols-4 gap-4">
            {kitchenOrders.map((order, idx) => (
              <div key={idx} className="bg-slate-800 border border-slate-700 rounded-xl p-4 shadow-lg">
                <div className="flex justify-between border-b border-slate-600 pb-2 mb-2">
                  <span className="font-bold text-xl text-orange-400">{order.tableName}</span>
                  <span className="text-xs text-gray-400">{new Date(order.time).toLocaleTimeString()}</span>
                </div>
                <ul className="space-y-2">
                  {order.items.map((item, i) => (
                    <li key={i} className="flex justify-between text-lg">
                      <span>{item.ProductName}</span>
                      <span className="font-bold bg-white text-black px-2 rounded">x{item.quantity}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}