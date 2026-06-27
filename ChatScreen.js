import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, SafeAreaView,
  StyleSheet, KeyboardAvoidingView, Platform, Modal
} from 'react-native';

const Colors = {
  primary: '#FF4D4D',
  background: '#FFF5F5',
  userBubble: '#FFD6D6',
  botBubble: '#F3F3F3',
  text: '#333333',
};

export default function ProfileSetupScreen() {
  const [messages, setMessages] = useState([
    { id: Date.now().toString(), sender: 'bot', text: 'Hi there! 👋 Tell me about yourself !' },
  ]);
  const [input, setInput] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState<any>(null);
  const flatListRef = useRef<FlatList>(null); // ✅ Typed ref

  useEffect(() => {
    setTimeout(() => {
      flatListRef?.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const extractProfile = (text: string) => {
    const extract = (pattern: string) => {
      try {
        const match = text.match(new RegExp(pattern, 'i'));
        return match?.[1]?.trim() || '-';
      } catch {
        return '-';
      }
    };
    return {
      name: extract("my name(?: is|'s)?\\s+([A-Za-z ]{2,})"),
      age: extract("i am (\\d{1,3}) years old"),
      dob: extract("born on ([A-Za-z0-9 ,/-]+)"),
      pob: extract("in ([A-Za-z ]+)[.\\s]*"),
      education: extract("studied ([A-Za-z0-9.\\s]+ at [A-Za-z0-9\\s]+)"),
      hobbies: extract("hobbies are ([\\w\\s,]+)"),
      father: extract("father(?:'s)? name is ([A-Za-z ]+)"),
      mother: extract("mother(?:'s)? name is ([A-Za-z ]+)"),
      religion: extract("i follow ([A-Za-z]+)"),
      blood: extract("blood group is ([A-Za-z0-9+\\-]+)"),
    };
  };

  const showProfileSummary = (data: any) => {
    const summaryArray = [
      { label: 'Name', value: data.name },
      { label: 'Age', value: data.age },
      { label: 'Date of Birth', value: data.dob },
      { label: 'Place of Birth', value: data.pob },
      { label: 'Education', value: data.education },
      { label: 'Hobbies', value: data.hobbies },
      { label: "Father's Name", value: data.father },
      { label: "Mother's Name", value: data.mother },
      { label: 'Religion', value: data.religion },
      { label: 'Blood Group', value: data.blood },
    ];

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { id: Date.now() + 'a', sender: 'bot', text: "Thanks! Here's your profile summary:" },
        { id: Date.now() + 'b', type: 'summary', data: summaryArray, sender: 'bot' },
        { id: Date.now() + 'c', sender: 'bot', text: 'Do you want to edit anything in your profile? 😊' },
        { id: 'editCheck', sender: 'bot', type: 'editOptions' },
      ]);
    }, 500);
  };

  const handleSend = () => {
    if (!input.trim()) return;
    const userInput = input.trim();
    setInput('');
    const newMessage = { id: Date.now().toString(), sender: 'user', text: userInput };
    setMessages(prev => [...prev, newMessage]);

    if (isEditing && userInput.includes(':')) {
      const updates = userInput.split('\n');
      const newProfile = { ...profileData };
      updates.forEach(line => {
        const [keyRaw, valueRaw] = line.split(':');
        if (keyRaw && valueRaw) {
          const key = keyRaw.trim().toLowerCase();
          const value = valueRaw.trim();
          switch (key) {
            case 'name': newProfile.name = value; break;
            case 'age': newProfile.age = value; break;
            case 'dob':
            case 'date of birth': newProfile.dob = value; break;
            case 'pob':
            case 'place of birth': newProfile.pob = value; break;
            case 'education': newProfile.education = value; break;
            case 'hobbies': newProfile.hobbies = value; break;
            case 'father': case "father's name": newProfile.father = value; break;
            case 'mother': case "mother's name": newProfile.mother = value; break;
            case 'religion': newProfile.religion = value; break;
            case 'blood': case 'blood group': newProfile.blood = value; break;
            default: break;
          }
        }
      });
      setProfileData(newProfile);
      setIsEditing(false);
      showProfileSummary(newProfile);
      return;
    }

    if (!profileSaved && !isEditing) {
      const data = extractProfile(userInput);
      setProfileData(data);
      showProfileSummary(data);
    }
  };

  const handleEditChoice = () => {
    setMessages(prev => {
      const filtered = prev.filter(
        m =>
          m.type !== 'summary' &&
          m.id !== 'editCheck' &&
          !(m.text?.includes("Thanks! Here's your profile summary:")) &&
          !(m.text?.includes("Do you want to edit anything in your profile?"))
      );
      return filtered;
    });

    const formattedText = `
Name: ${profileData.name}
Age: ${profileData.age}
Date of Birth: ${profileData.dob}
Place of Birth: ${profileData.pob}
Education: ${profileData.education}
Hobbies: ${profileData.hobbies}
Father's Name: ${profileData.father}
Mother's Name: ${profileData.mother}
Religion: ${profileData.religion}
Blood Group: ${profileData.blood}
`.trim();

    setInput(formattedText);
    setIsEditing(true);

    setTimeout(() => {
      setMessages(prev => [
        ...prev,
        { id: Date.now().toString(), sender: 'bot', text: '🔃 Profile loaded in input field. Edit and send when ready!' },
      ]);
    }, 100);
  };

  const handleSubmitProfile = () => {
    setProfileSaved(true);
    setShowModal(true);
    setIsEditing(false);
  };

  const renderItem = ({ item }: any) => {
    const timestamp = new Date(Number(item.id.split(/[a-z]/)[0])).toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', hour12: false
    });

    if (item.type === 'summary') {
      return (
        <View style={styles.messageRow}>
          <Text style={styles.avatar}>🤖</Text>
          <View style={[styles.bubble, styles.botBubble]}>
            <Text style={[styles.text, { fontWeight: 'bold', fontSize: 16, marginBottom: 6 }]}>📄 PROFILE SUMMARY</Text>
            {item.data.map((entry: any, index: number) => (
              <Text key={index} style={styles.text}>
                <Text style={{ fontWeight: 'bold' }}>{entry.label}: </Text>{entry.value}
              </Text>
            ))}
            <Text style={styles.timestamp}>{timestamp}</Text>
          </View>
        </View>
      );
    }

    if (item.type === 'editOptions') {
      return (
        <View style={styles.messageRow}>
          <Text style={styles.avatar}>🤖</Text>
          <View style={[styles.bubble, styles.botBubble, { flexDirection: 'row', justifyContent: 'space-around' }]}>
            <TouchableOpacity onPress={handleEditChoice} style={styles.button}>
              <Text style={styles.buttonText}>Edit 📝</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={handleSubmitProfile} style={styles.button}>
              <Text style={styles.buttonText}>Submit Profile</Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }

    return (
      <View style={styles.messageRow}>
        <Text style={styles.avatar}>{item.sender === 'user' ? '👩‍💻' : '🤖'}</Text>
        <View style={[styles.bubble, item.sender === 'user' ? styles.userBubble : styles.botBubble]}>
          <Text style={styles.text}>{item.text}</Text>
          <Text style={styles.timestamp}>{timestamp}</Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>AI Profile Assistant</Text>
        <Text style={styles.subHeader}>Profile Upload Helper</Text>
      </View>

      <KeyboardAvoidingView style={styles.body} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.chat}
          extraData={messages}
        />

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={isEditing ? "Edit your profile details..." : "Type your profile or edit here..."}
            placeholderTextColor="#888"
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend}>
            <Text style={styles.sendIcon}>🚀</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <Modal visible={showModal} animationType="fade" transparent onRequestClose={() => setShowModal(false)}>
        <View style={styles.modalBackdrop}>
          <View style={styles.modalBox}>
            <Text style={styles.modalText}>🎉 Profile submitted successfully!</Text>
            <TouchableOpacity
              style={styles.modalClose}
              onPress={() => {
                setShowModal(false);
                setMessages(prev => [
                  ...prev,
                  
                  { id: Date.now().toString() + 'chat', sender: 'bot', text: 'Do you want a little chat now? 💬' },
                ]);
              }}
            >
              <Text style={{ color: '#fff', fontWeight: 'bold' }}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    alignItems: 'center',
    paddingTop: Platform.OS === 'android' ? 40 : 60,
    paddingBottom: 14,
  },
  headerTitle: { color: '#fff', fontWeight: 'bold', fontSize: 20 },
  subHeader: { color: '#fff', fontSize: 13, marginTop: 2 },
  body: { flex: 1 },
  chat: { padding: 12 },
  messageRow: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  avatar: { fontSize: 20, marginRight: 6 },
  bubble: {
    borderRadius: 14,
    padding: 10,
    maxWidth: '85%',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  userBubble: { backgroundColor: Colors.userBubble },
  botBubble: { backgroundColor: Colors.botBubble },
  text: { color: Colors.text, lineHeight: 22 },
  timestamp: { fontSize: 10, color: '#999', marginTop: 4, textAlign: 'right' },
  inputRow: {
    flexDirection: 'row',
    padding: 10,
    borderTopWidth: 1,
    borderColor: '#eee',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  input: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 8,
    fontSize: 16,
    color: '#333',
    maxHeight: 120,
  },
  sendBtn: { marginLeft: 8, backgroundColor: Colors.primary, borderRadius: 20, padding: 10 },
  sendIcon: { fontSize: 18, color: '#fff' },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: Colors.primary,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' },
  modalBox: { backgroundColor: '#fff', padding: 25, borderRadius: 18, alignItems: 'center' },
  modalText: { fontSize: 18, color: Colors.primary, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  modalClose: {
    backgroundColor: Colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 25,
    borderRadius: 18,
  },
});