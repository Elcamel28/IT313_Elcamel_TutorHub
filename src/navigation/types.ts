import type {
  NavigatorScreenParams,
} from '@react-navigation/native';
import type { Tutor } from '../types';

export type TabParamList = {
  Home: undefined;
  Bookings: undefined;
};

export type RootStackParamList = {
  MainTabs: NavigatorScreenParams<TabParamList> | undefined;
  TutorDetails: {
    tutor: Tutor;
  };
};