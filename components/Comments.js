import { useEffect, useState } from 'react'
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native'
import Ionicons from '@expo/vector-icons/Ionicons'
import { addDoc, collection, deleteDoc, doc, onSnapshot, orderBy, query } from 'firebase/firestore'
import { database } from '../firebase'
import { useAuth } from '../AuthContext'
import { confirmAction } from '../message'
import { colors, formatDate, shadow } from '../theme'
import Avatar from './Avatar'

export default function Comments({ observationId }) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')

  useEffect(() => {
    const commentsQuery = query(
      collection(database, 'observations', observationId, 'comments'),
      orderBy('createdAt')
    )
    const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      setComments(snapshot.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
    return unsubscribe
  }, [observationId])

  async function sendComment() {
    if (!text.trim()) {
      return
    }
    const newText = text.trim()
    setText('')
    await addDoc(collection(database, 'observations', observationId, 'comments'), {
      text: newText,
      author: user.email,
      createdAt: Date.now(),
    })
  }

  function deleteComment(comment) {
    confirmAction('Slet kommentar', 'Vil du slette din kommentar?', () =>
      deleteDoc(doc(database, 'observations', observationId, 'comments', comment.id))
    )
  }

  return (
    <View style={styles.section}>
      <Text style={styles.title}>Kommentarer ({comments.length})</Text>

      {comments.length === 0 && <Text style={styles.empty}>Ingen kommentarer endnu.</Text>}

      {comments.map((comment) => (
        <View key={comment.id} style={styles.comment}>
          <Avatar email={comment.author} size={32} color={colors.primaryLight} textColor={colors.primary} />
          <View style={{ flex: 1 }}>
            <View style={styles.commentHeader}>
              <Text style={styles.author} numberOfLines={1}>{comment.author}</Text>
              <Text style={styles.date}>{formatDate(comment.createdAt)}</Text>
            </View>
            <Text style={styles.text}>{comment.text}</Text>
          </View>
          {comment.author === user.email && (
            <Pressable onPress={() => deleteComment(comment)}>
              <Ionicons name="trash-outline" size={18} color={colors.muted} />
            </Pressable>
          )}
        </View>
      ))}

      <View style={styles.inputRow}>
        <TextInput
          style={styles.input}
          placeholder="Skriv en kommentar"
          placeholderTextColor={colors.muted}
          value={text}
          onChangeText={setText}
          multiline
        />
        <Pressable style={styles.sendButton} onPress={sendComment}>
          <Ionicons name="send" size={18} color="#fff" />
        </Pressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  section: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    ...shadow,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    color: colors.text,
  },
  empty: {
    color: colors.muted,
  },
  comment: {
    flexDirection: 'row',
    gap: 10,
    alignItems: 'flex-start',
  },
  commentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  author: {
    flexShrink: 1,
    fontWeight: 'bold',
    color: colors.text,
    fontSize: 13,
  },
  date: {
    color: colors.muted,
    fontSize: 12,
  },
  text: {
    color: colors.text,
    fontSize: 15,
    marginTop: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 12,
    fontSize: 15,
    color: colors.text,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
})
