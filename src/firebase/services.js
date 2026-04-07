import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDocs,
  getDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './config';

export const uploadImage = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(`https://api.imgbb.com/1/upload?key=${import.meta.env.VITE_IMGBB_API_KEY}`, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (data.success) {
    return data.data.url;
  }

  throw new Error(data.error?.message || 'Image upload failed');
};

export const addProduct = async (productData) => {
  const docRef = await addDoc(collection(db, 'products'), {
    ...productData,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateProduct = async (id, data) => {
  await updateDoc(doc(db, 'products', id), data);
};

export const deleteProduct = async (id) => {
  await deleteDoc(doc(db, 'products', id));
};

export const getProducts = async () => {
  const snapshot = await getDocs(collection(db, 'products'));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const getProduct = async (id) => {
  const docSnap = await getDoc(doc(db, 'products', id));
  return { id: docSnap.id, ...docSnap.data() };
};

export const subscribeToProducts = (callback) => {
  const q = collection(db, 'products');
  return onSnapshot(q, (snapshot) => {
    const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    docs.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
    callback(docs);
  }, (error) => {
    console.error('Products subscription error:', error);
    callback([]);
  });
};

export const addOrder = async (orderData) => {
  const docRef = await addDoc(collection(db, 'orders'), {
    ...orderData,
    createdAt: serverTimestamp(),
    orderStatus: 'Pending',
  });
  return docRef.id;
};

export const updateOrderStatus = async (orderId, status) => {
  await updateDoc(doc(db, 'orders', orderId), { orderStatus: status });
};

export const subscribeToOrders = (callback) => {
  console.log('subscribeToOrders: setting up listener');
  const q = collection(db, 'orders');
  return onSnapshot(q, (snapshot) => {
    console.log('subscribeToOrders: got snapshot', snapshot.docs.length, 'docs');
    const docs = snapshot.docs.map((doc) => {
      const data = doc.data();
      console.log('subscribeToOrders: doc', doc.id, data);
      return { id: doc.id, ...data };
    });
    docs.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
    callback(docs);
  }, (error) => {
    console.error('Orders subscription error:', error);
    callback([]);
  });
};

export const getUserOrders = async (userId) => {
  const q = query(collection(db, 'orders'), where('userId', '==', userId));
  const snapshot = await getDocs(q);
  const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  docs.sort((a, b) => {
    const aTime = a.createdAt?.toMillis?.() || 0;
    const bTime = b.createdAt?.toMillis?.() || 0;
    return bTime - aTime;
  });
  return docs;
};

export const subscribeToUserOrders = (userId, callback) => {
  const q = query(collection(db, 'orders'), where('userId', '==', userId));
  return onSnapshot(q, (snapshot) => {
    const docs = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    docs.sort((a, b) => {
      const aTime = a.createdAt?.toMillis?.() || 0;
      const bTime = b.createdAt?.toMillis?.() || 0;
      return bTime - aTime;
    });
    callback(docs);
  }, (error) => {
    console.error('User orders subscription error:', error);
    callback([]);
  });
};

export const addUser = async (userData) => {
  const q = query(collection(db, 'users'), where('uid', '==', userData.uid));
  const snapshot = await getDocs(q);
  if (snapshot.empty) {
    await addDoc(collection(db, 'users'), {
      ...userData,
      createdAt: serverTimestamp(),
    });
  }
};

export const getUsers = async () => {
  const snapshot = await getDocs(collection(db, 'users'));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};
