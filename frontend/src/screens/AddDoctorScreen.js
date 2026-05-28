import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
import axios from 'axios';
import { API_BASE_URL } from '../api';

export default function AddDoctorScreen({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [hospital, setHospital] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!firstName || !lastName || !specialization) {
      Alert.alert("Missing Info", "First Name, Last Name, and Specialization are required.");
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API_BASE_URL}/api/doctors`, {
        first_name: firstName,
        last_name: lastName,
        specialization: specialization,
        hospital_clinic_name: hospital,
        city: city,
        phone: ''
      });
      
      Alert.alert("Success!", "Doctor added to directory.");
      
      // Reset form
      setFirstName('');
      setLastName('');
      setSpecialization('');
      setHospital('');
      setCity('');
      
      // Navigate back to Dashboard
      navigation.navigate('Dashboard');
    } catch (error) {
      Alert.alert("Error", error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView 
      style={styles.container} 
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Add Doctor</Text>
      </View>

      <View style={styles.content}>
        <View style={styles.card}>
          
          <Text style={styles.label}>First Name *</Text>
          <TextInput style={styles.input} placeholder="e.g. John" value={firstName} onChangeText={setFirstName} />

          <Text style={styles.label}>Last Name *</Text>
          <TextInput style={styles.input} placeholder="e.g. Doe" value={lastName} onChangeText={setLastName} />

          <Text style={styles.label}>Specialization *</Text>
          <TextInput style={styles.input} placeholder="e.g. Cardiologist" value={specialization} onChangeText={setSpecialization} />

          <Text style={styles.label}>Hospital/Clinic</Text>
          <TextInput style={styles.input} placeholder="e.g. City Hospital" value={hospital} onChangeText={setHospital} />

          <Text style={styles.label}>City</Text>
          <TextInput style={styles.input} placeholder="e.g. New York" value={city} onChangeText={setCity} />

          <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading}>
            <Text style={styles.buttonText}>{loading ? 'Saving...' : 'Save Doctor'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f1f5f9' },
  scrollContent: { flexGrow: 1, paddingBottom: 40 },
  header: {
    backgroundColor: '#0ea5e9',
    paddingTop: 60, paddingBottom: 30, paddingHorizontal: 25,
    borderBottomLeftRadius: 30, borderBottomRightRadius: 30,
  },
  headerTitle: { color: '#ffffff', fontSize: 30, fontWeight: '800' },
  content: { padding: 20, marginTop: -20 },
  card: { backgroundColor: '#ffffff', borderRadius: 24, padding: 24, elevation: 6 },
  label: { fontSize: 16, fontWeight: '600', color: '#1e293b', marginBottom: 8, marginTop: 15 },
  input: {
    backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1',
    borderRadius: 12, padding: 14, fontSize: 16, color: '#334155'
  },
  button: { backgroundColor: '#0ea5e9', paddingVertical: 16, borderRadius: 16, alignItems: 'center', marginTop: 30 },
  buttonText: { color: '#ffffff', fontSize: 16, fontWeight: '700' },
});
