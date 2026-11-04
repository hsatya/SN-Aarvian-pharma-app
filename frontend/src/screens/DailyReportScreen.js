import React, { useCallback, useContext, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import axios from 'axios';
import { API_BASE_URL } from '../api';
import { AuthContext } from '../context/AuthContext';

const today = () => new Date().toISOString().slice(0, 10);
export default function DailyReportScreen() {
  const { user } = useContext(AuthContext);
  const [date, setDate] = useState(today()); const [report, setReport] = useState(null);
  const load = useCallback(async () => { if (!user?.id) return; try { const { data } = await axios.get(`${API_BASE_URL}/api/reports/daily`, { params: { mr_id:user.id, date } }); setReport(data); } catch(e) { Alert.alert('Could not load report', e.response?.data?.error || e.message); } }, [user?.id,date]);
  useFocusEffect(useCallback(() => { load(); }, [load]));
  return <ScrollView style={s.page} contentContainerStyle={s.content}>
    <Text style={s.title}>Daily activity report</Text><Text style={s.sub}>Your visits, itinerary, and shift for a selected date</Text>
    <Text style={s.label}>Report date (YYYY-MM-DD)</Text><View style={s.dateRow}><TextInput value={date} onChangeText={setDate} style={s.input} placeholder="YYYY-MM-DD"/><TouchableOpacity onPress={load} style={s.button}><Text style={s.buttonText}>View</Text></TouchableOpacity></View>
    {report && <><View style={s.stats}><View style={s.stat}><Text style={s.value}>{report.completed_visits}</Text><Text style={s.caption}>Visits logged</Text></View><View style={s.stat}><Text style={s.value}>{report.planned_visits}</Text><Text style={s.caption}>Visits planned</Text></View><View style={s.stat}><Text style={s.value}>{report.attendance ? (report.attendance.clock_out_time ? 'Done' : 'Active') : '—'}</Text><Text style={s.caption}>Shift</Text></View></View>
      {report.attendance && <View style={s.card}><Text style={s.cardTitle}>Attendance</Text><Text style={s.detail}>Started: {new Date(report.attendance.clock_in_time).toLocaleTimeString()}</Text><Text style={s.detail}>Ended: {report.attendance.clock_out_time ? new Date(report.attendance.clock_out_time).toLocaleTimeString() : 'Still active'}</Text></View>}
      <Text style={s.section}>Visit activity</Text>{report.visits.length ? report.visits.map(v=><View key={v.id} style={s.card}><Text style={s.cardTitle}>Dr. {v.doctors?.first_name} {v.doctors?.last_name}</Text><Text style={s.detail}>{new Date(v.visit_date).toLocaleTimeString()} · {v.status}</Text><Text style={s.detail}>{v.notes || 'No notes recorded'}</Text></View>) : <View style={s.card}><Text style={s.detail}>No visits recorded for this date.</Text></View>}</>}
  </ScrollView>;
}
const s=StyleSheet.create({page:{flex:1,backgroundColor:'#f1f5f9'},content:{padding:22,paddingTop:56},title:{fontSize:27,fontWeight:'800',color:'#0f172a'},sub:{fontSize:14,color:'#64748b',marginVertical:8,marginBottom:22},label:{fontSize:14,color:'#334155',fontWeight:'700',marginBottom:8},dateRow:{flexDirection:'row',gap:10},input:{flex:1,backgroundColor:'#fff',borderRadius:10,paddingHorizontal:14,borderWidth:1,borderColor:'#cbd5e1'},button:{backgroundColor:'#0284c7',borderRadius:10,paddingHorizontal:20,justifyContent:'center'},buttonText:{color:'#fff',fontWeight:'700'},stats:{flexDirection:'row',gap:10,marginVertical:18},stat:{flex:1,backgroundColor:'#fff',borderRadius:14,padding:14},value:{fontWeight:'800',fontSize:23,color:'#0284c7'},caption:{fontSize:12,color:'#64748b',marginTop:4},section:{fontWeight:'800',fontSize:20,color:'#0f172a',marginBottom:12,marginTop:8},card:{backgroundColor:'#fff',padding:16,borderRadius:14,marginBottom:10},cardTitle:{fontSize:16,fontWeight:'700',color:'#1e293b',marginBottom:5},detail:{fontSize:14,color:'#64748b',marginTop:5}});
