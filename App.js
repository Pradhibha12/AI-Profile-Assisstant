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
  labelText: '#111',
  valueText: '#666',
};

export default function ProfileSetupScreen() {
  const [messages, setMessages] = useState([
    { id: Date.now().toString(), sender: 'bot', text: 'Hi there! 👋 Tell me about yourself !' },
  ]);
  const [input, setInput] = useState('');
  const [profileSaved, setProfileSaved] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState(null);
  const [showContinueChat, setShowContinueChat] = useState(false);
  const [summaryExpanded, setSummaryExpanded] = useState(true);
  const flatListRef = useRef(null);

  useEffect(() => {
    setTimeout(() => {
      flatListRef?.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages]);

  const extractProfile = (text) => {
    const extract = (pattern) => {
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

  const showProfileSummary = (data) => {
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
        {
          id: Date.now() + 'a',
          sender: 'bot',
          type: 'profileSummaryWithHeader',
          data: summaryArray,
          editPrompt: profileSaved ? '' : 'Do you want to edit anything in your profile? 😊',
        }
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
    setMessages(prev => prev.filter(m => m.type !== 'profileSummaryWithHeader'));

    const formattedText = `Name: ${profileData.name}\nAge: ${profileData.age}\nDate of Birth: ${profileData.dob}\nPlace of Birth: ${profileData.pob}\nEducation: ${profileData.education}\nHobbies: ${profileData.hobbies}\nFather's Name: ${profileData.father}\nMother's Name: ${profileData.mother}\nReligion: ${profileData.religion}\nBlood Group: ${profileData.blood}`;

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
    setShowContinueChat(true);
  };

  const renderItem = ({ item }) => {
    const timestamp = new Date(Number(item.id.split(/[a-z]/)[0])).toLocaleTimeString([], {
      hour: '2-digit', minute: '2-digit', hour12: false
    });

    if (item.id === 'continueChat') {
      return (
        <View style={styles.messageRow}>
          <Text style={styles.avatar}>🤖</Text>
          <View style={[styles.bubble, styles.botBubble]}>
            <Text style={styles.text}>🎉 Your profile is set! You can keep chatting or update anytime. 😊</Text>
            <Text style={styles.timestamp}>{timestamp}</Text>
          </View>
        </View>
      );
    }

    if (item.type === 'profileSummaryWithHeader') {
      return (
        <View style={styles.messageRow}>
          <Text style={styles.avatar}>🤖</Text>
          <View style={[styles.bubble, styles.botBubble, styles.card]}>
            <Text style={styles.summaryHeader}>Profile Summary</Text>
            <TouchableOpacity onPress={() => setSummaryExpanded(!summaryExpanded)}>
              <Text style={{ color: Colors.primary, fontWeight: 'bold' }}>{summaryExpanded ? 'Hide ▲' : 'Show ▼'}</Text>
            </TouchableOpacity>
            {summaryExpanded && item.data.map((entry, index) => (
              <View key={index}>
                <View style={styles.summaryRow}>
                  <Text style={styles.summaryLabel}>{entry.label}</Text>
                  <Text style={styles.summaryValue}>{entry.value}</Text>
                </View>
                <View style={styles.divider} />
              </View>
            ))}
            {!profileSaved && summaryExpanded && (
              <View style={styles.summaryButtons}>
                <TouchableOpacity onPress={handleEditChoice} style={styles.button}>
                  <Text style={styles.buttonText}>Edit 📝</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={handleSubmitProfile} style={styles.button}>
                  <Text style={styles.buttonText}>Submit Profile</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.messageRow, { justifyContent: item.sender === 'user' ? 'flex-end' : 'flex-start' }]}>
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
          data={
            showContinueChat
              ? [...messages, { id: 'continueChat', sender: 'bot', text: 'Continue Chat' }]
              : messages
          }
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.chat}
        />

        <View style={styles.inputRow}>
          <TextInput
            style={styles.input}
            value={input}
            onChangeText={setInput}
            placeholder={isEditing ? "Edit your profile details..." : "Type your profile or ask me anything..."}
            placeholderTextColor="#888"
            multiline
          />
          <TouchableOpacity style={styles.sendBtn} onPress={handleSend} disabled={!input.trim()}>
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
              onPress={() => setShowModal(false)}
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
  summaryHeader: { fontSize: 16, marginBottom: 8, color: Colors.text, fontWeight: 'bold' },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
    flexWrap: 'wrap',
  },
  summaryLabel: {
    width: '45%',
    color: Colors.labelText,
    fontSize: 14,
    fontWeight: '600'
  },
  summaryValue: {
    width: '50%',
    color: Colors.valueText,
    fontSize: 14,
    textAlign: 'right',
    fontWeight: '500'
  },
  divider: {
    height: 1,
    backgroundColor: '#ddd',
    marginVertical: 4,
    opacity: 0.5,
  },
  summaryButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  button: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: Colors.primary,
    marginHorizontal: 4,
  },
  buttonText: { color: '#fff', fontWeight: 'bold' },
  modalBackdrop: {
    flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center', alignItems: 'center'
  },
  modalBox: {
    backgroundColor: '#fff', padding: 25,
    borderRadius: 18, alignItems: 'center'
  },
  modalText: {
    fontSize: 18, color: Colors.primary,
    fontWeight: 'bold', marginBottom: 12, textAlign: 'center'
  },
  modalClose: {
    backgroundColor: Colors.primary,
    paddingVertical: 8, paddingHorizontal: 25,
    borderRadius: 18,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 3 },
    shadowRadius: 6,
    elevation: 4,
  },
});




