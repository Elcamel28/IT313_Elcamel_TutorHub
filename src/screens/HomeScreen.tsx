import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import SessionCard from '../components/SessionCard';
import { supabase } from '../services/supabase';
import { useTutorStore } from '../store/tutorStore';
import type { Tutor } from '../types';

type Props = {
  onSelectTutor: (tutor: Tutor) => void;
};

type DatabaseTutor = {
  id: number;
  name: string;
  subject: string;
  price: number;
  rating: number;
};

export default function HomeScreen({
  onSelectTutor,
}: Props) {
  const [tutors, setTutors] = useState<Tutor[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  // Zustand global state
  const search = useTutorStore((state) => state.search);

  const selectedSubject = useTutorStore(
    (state) => state.selectedSubject
  );

  const setSearch = useTutorStore(
    (state) => state.setSearch
  );

  const setSelectedSubject = useTutorStore(
    (state) => state.setSelectedSubject
  );

  useEffect(() => {
    loadTutors();
  }, []);

  async function loadTutors() {
    try {
      setLoading(true);
      setErrorMessage('');

      const { data, error } = await supabase
        .from('tutors')
        .select('id, name, subject, price, rating')
        .order('id');

      if (error) throw error;

      const formattedTutors: Tutor[] = (
        data as DatabaseTutor[]
      ).map((tutor) => ({
        id: String(tutor.id),
        name: tutor.name,
        subject: tutor.subject,
        category: tutor.subject,
        price: Number(tutor.price),
        rating: Number(tutor.rating),
      }));

      setTutors(formattedTutors);
    } catch (error: unknown) {
      console.log('Supabase error:', error);

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'Could not load tutors.'
      );
    } finally {
      setLoading(false);
    }
  }

  const subjects = useMemo(() => {
    return [
      'All',
      ...new Set(
        tutors.map((tutor) => tutor.subject)
      ),
    ];
  }, [tutors]);

  const filteredTutors = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return tutors.filter((tutor) => {
      const matchesSearch =
        `${tutor.name} ${tutor.subject}`
          .toLowerCase()
          .includes(keyword);

      const matchesSubject =
        selectedSubject === 'All' ||
        tutor.subject === selectedSubject;

      return matchesSearch && matchesSubject;
    });
  }, [tutors, search, selectedSubject]);

  return (
    <LinearGradient
      colors={['#DACAF4', '#C6AEEF', '#D5C0F4']}
      start={{ x: 1, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <Text style={styles.title}>
        TutorHub
      </Text>

      <Text style={styles.subtitle}>
        Find the right tutor for you.
      </Text>

      <TextInput
        style={styles.search}
        placeholder="Search tutors or subjects..."
        placeholderTextColor="#8B7BA3"
        value={search}
        onChangeText={setSearch}
      />

      <View style={styles.filterContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.filters}
        >
          {subjects.map((subject) => (
            <TouchableOpacity
              key={subject}
              style={[
                styles.chip,
                selectedSubject === subject &&
                  styles.activeChip,
              ]}
              onPress={() =>
                setSelectedSubject(subject)
              }
            >
              <Text
                style={[
                  styles.chipText,
                  selectedSubject === subject &&
                    styles.activeChipText,
                ]}
              >
                {subject}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#8156B5"
        />
      ) : errorMessage ? (
        <Text style={styles.error}>
          {errorMessage}
        </Text>
      ) : (
        <>
          <Text style={styles.resultCount}>
            {filteredTutors.length} tutor
            {filteredTutors.length === 1
              ? ''
              : 's'} found
          </Text>

          <FlatList
            data={filteredTutors}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <SessionCard
                tutor={item}
                onPress={() =>
                  onSelectTutor(item)
                }
              />
            )}
            ListEmptyComponent={
              <Text style={styles.empty}>
                No tutors found.
              </Text>
            }
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.list}
          />
        </>
      )}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    paddingTop: 30,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#5B3785',
    marginBottom: 5,
  },
  subtitle: {
    fontSize: 16,
    color: '#674A85',
    marginBottom: 20,
  },
  search: {
    backgroundColor: '#F8F4FF',
    padding: 16,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E1D3F5',
    color: '#38244D',
    fontSize: 15,
  },
  filterContainer: {
    marginBottom: 15,
  },
  filters: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  chip: {
    backgroundColor: '#F8F4FF',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E1D3F5',
  },
  activeChip: {
    backgroundColor: '#8156B5',
    borderColor: '#8156B5',
  },
  chipText: {
    color: '#674A85',
    fontWeight: '600',
    fontSize: 14,
  },
  activeChipText: {
    color: '#FFFFFF',
  },
  resultCount: {
    color: '#674A85',
    fontSize: 14,
    marginBottom: 12,
  },
  list: {
    paddingBottom: 20,
  },
  empty: {
    textAlign: 'center',
    marginTop: 30,
    color: '#674A85',
  },
  error: {
    textAlign: 'center',
    marginTop: 30,
    color: '#B91C1C',
  },
});