import { collection, doc, getFirestore, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { auth } from './firebase.js'

let db = null
if (auth) {
  try {
    db = getFirestore(auth.app)
  } catch (error) {
    console.error('Could not initialize the library:', error)
  }
}
export { db }

function libraryCollection(uid) {
  if (!db) throw new Error('Firebase is not configured.')
  return collection(db, 'users', uid, 'library')
}

export function subscribeToLibrary(uid, onBooks, onError) {
  return onSnapshot(libraryCollection(uid), (snapshot) => {
    onBooks(snapshot.docs.map((item) => ({ ...item.data(), id: item.id })))
  }, onError)
}

export function subscribeToSavedBook(uid, bookId, onSaved, onError) {
  return onSnapshot(doc(libraryCollection(uid), bookId), (snapshot) => {
    onSaved(snapshot.exists())
  }, onError)
}

export async function saveBook(uid, book) {
  await setDoc(doc(libraryCollection(uid), book.id), {
    title: book.title,
    author: book.author,
    subTitle: book.subTitle,
    imageLink: book.imageLink,
    subscriptionRequired: book.subscriptionRequired,
    savedAt: serverTimestamp(),
  })
}
