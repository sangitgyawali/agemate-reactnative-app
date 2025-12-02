import React, { useState, useCallback, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Platform,
  Dimensions,
  Share,
  useColorScheme,
} from 'react-native';

// --- I. THEME & STYLES ---

// Constants
const SCREEN_WIDTH = Dimensions.get('window').width;
const IS_SMALL_SCREEN = SCREEN_WIDTH < 375;
const IS_TABLET = SCREEN_WIDTH >= 600;

// Emojis for Icons (can be replaced with vector icons like FontAwesome/Ionicons in a real app)
const EMOJIS = {
  Home: '🏠', Tools: '🛠️', Settings: '⚙️', Calculator: '🔢',
  Back: '⬅️', Share: '📤', DOB: '🎂', AsOf: '🗓️',
  Error: '⚠️', Primary: '✨', Time: '⏰', NextBday: '🎁',
  Day: '📅', Week: '🗓️', Hour: '🕰️', Minute: '⏱️', Second: '⏳',
  YearPercent: '📈',
  DateDiff: '↔️',
  Language: '🌍', Privacy: '🔒', About: 'ℹ️',
  Sun: '☀️', Moon: '🌙', Check: '✅', Contact: '📞'
};

const LIGHT_THEME = {
  primary: '#4F46E5', // Indigo-600
  primaryLight: '#6366F1', // Indigo-500
  background: '#F9FAFB', // Gray-50
  cardBackground: '#FFFFFF',
  text: '#1F2937', // Gray-800
  secondaryText: '#6B7280', // Gray-500
  border: '#E5E7EB', // Gray-200
  accent: '#EC4899', // Pink-500
  error: '#DC2626', // Red-600
  shadow: '#1F293720',
};

const DARK_THEME = {
  primary: '#A5B4FC', // Indigo-300
  primaryLight: '#818CF8', // Indigo-400
  background: '#111827', // Gray-900
  cardBackground: '#1F2937', // Gray-800
  text: '#F9FAFB', // Gray-50
  secondaryText: '#D1D5DB', // Gray-300
  border: '#374151', // Gray-700
  accent: '#F472B6', // Pink-400
  error: '#FCA5A5', // Red-300
  shadow: '#00000080',
};

const getThemeStyles = (theme) => {
  const colors = theme === 'dark' ? DARK_THEME : LIGHT_THEME;

  return StyleSheet.create({
    // Global
    appContainer: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cardWrapper: {
      width: '100%',
      maxWidth: IS_TABLET ? 700 : 600, // Increased max width for tablet support
      height: '100%',
      backgroundColor: colors.cardBackground,
      overflow: 'hidden',
    },

    // Color Access Utility Style (Fix for placeholderTextColor error)
    secondaryTextColor: {
      color: colors.secondaryText
    },

    // Screen Containers
    screenContainer: {
      flex: 1,
      paddingHorizontal: IS_SMALL_SCREEN ? 15 : 20,
      paddingBottom: 60 + (Platform.OS === 'ios' ? 20 : 0), // TabBar Height + safe area
      position: 'relative',
    },
    scrollContent: {
      flexGrow: 1,
      paddingBottom: 20, // Extra padding for scroll
    },

    // App Header (Title and Theme Toggle)
    appHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingHorizontal: IS_SMALL_SCREEN ? 15 : 20,
      paddingTop: Platform.OS === 'android' ? 35 : 50, // Android status bar compensation
      paddingBottom: 10,
      backgroundColor: colors.cardBackground,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    appTitle: {
      fontSize: 26, // Slightly larger
      fontWeight: '900',
      color: colors.primary,
    },
    themeToggle: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: colors.border,
      shadowColor: colors.shadow,
      shadowOpacity: 0.1,
      shadowRadius: 3,
      elevation: 2,
    },
    themeIcon: {
      fontSize: 20,
      color: colors.text,
    },

    // Header and Welcome
    header: {
      alignItems: 'flex-start',
      marginBottom: 30, // Increased spacing
      paddingTop: 10,
    },
    welcomeText: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.primaryLight,
      marginBottom: 8,
    },
    headerTitle: {
      fontSize: IS_SMALL_SCREEN ? 28 : 32, // Larger titles
      fontWeight: '800',
      color: colors.text,
      marginBottom: 4,
    },
    headerSubtitle: {
      fontSize: 16,
      color: colors.secondaryText,
    },

    // Input Styles
    inputGroup: {
      marginBottom: 24,
    },
    inputLabel: {
      fontSize: 15,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 10, // Increased spacing
      flexDirection: 'row',
      alignItems: 'center',
    },
    inputIcon: {
      fontSize: 18,
      color: colors.primary,
      marginRight: 8,
    },
    textInput: {
      height: 52, // Taller input
      borderColor: colors.border,
      borderWidth: 1,
      borderRadius: 14, // More rounded corners
      paddingHorizontal: 18,
      fontSize: 17,
      backgroundColor: colors.cardBackground,
      color: colors.text,
      // Focus style
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 5,
      elevation: 2,
    },
    errorBox: {
      padding: 15, // Larger padding
      borderRadius: 12,
      backgroundColor: colors.error + '30',
      marginBottom: 24,
      borderLeftWidth: 5, // Highlight error
      borderLeftColor: colors.error,
    },
    errorText: {
      color: colors.error,
      fontWeight: '600',
      fontSize: 15,
    },

    // Buttons
    calculateButton: {
      height: 60, // Taller button
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 6 }, // Deeper shadow
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
      flexDirection: 'row',
    },
    buttonPrimary: {
      backgroundColor: colors.primary,
    },
    buttonDisabled: {
      backgroundColor: colors.border,
      shadowOpacity: 0,
      elevation: 0,
    },
    calculateButtonText: {
      color: '#FFFFFF',
      fontSize: 18,
      fontWeight: '700',
      marginLeft: 5,
    },

    // Bottom Navigation Bar
    tabBarContainer: {
      flexDirection: 'row',
      height: 60 + (Platform.OS === 'ios' ? 20 : 0),
      backgroundColor: colors.cardBackground,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      paddingBottom: Platform.OS === 'ios' ? 20 : 0,
      maxWidth: IS_TABLET ? 700 : 600,
      alignSelf: 'center',
      borderTopLeftRadius: 15, // Nice touch
      borderTopRightRadius: 15,
      overflow: 'hidden',
    },
    tabItem: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 5,
    },
    tabIcon: {
      fontSize: 26, // Larger icon
      color: colors.secondaryText,
    },
    tabIconActive: {
      color: colors.primary,
      // Optional: Add a subtle effect like scale
      transform: [{ scale: 1.1 }],
    },
    tabLabel: {
      fontSize: 11,
      color: colors.secondaryText,
      fontWeight: '500',
      marginTop: 2,
    },
    tabLabelActive: {
      color: colors.primary,
      fontWeight: '700',
    },

    // ResultScreen: AgeCard styles
    resultHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 10,
      marginBottom: 10,
    },
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 5,
    },
    backButtonIcon: {
      fontSize: 20,
      color: colors.secondaryText,
    },
    backButtonText: {
      color: colors.secondaryText,
      fontSize: 14,
      marginLeft: 5,
      fontWeight: '600',
    },
    resultTitle: {
      fontSize: IS_SMALL_SCREEN ? 24 : 28,
      fontWeight: '800',
      color: colors.text,
      textAlign: 'center',
      flex: 1,
      // Adjust alignment for back button space
      marginRight: IS_SMALL_SCREEN ? 10 : 10,
    },

    ageCardContainer: {
      backgroundColor: colors.primary,
      borderRadius: 25, // More rounded
      padding: 25,
      marginBottom: 30, // Increased spacing
      elevation: 8,
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.4,
      shadowRadius: 15,
    },
    ageHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 20,
    },
    ageIcon: {
      fontSize: 32,
      marginRight: 10,
      color: '#FFFFFF',
    },
    ageTitle: {
      fontSize: 22,
      fontWeight: '800',
      color: '#FFFFFF',
    },
    ageMainValue: {
      fontSize: IS_SMALL_SCREEN ? 50 : 60, // Larger age display
      fontWeight: '900',
      color: '#FFFFFF',
      textAlign: 'center',
      lineHeight: IS_SMALL_SCREEN ? 50 : 60,
      marginBottom: 10,
    },
    ageUnitText: {
      fontSize: IS_SMALL_SCREEN ? 20 : 24,
      fontWeight: '600',
      color: '#E0E7FF',
    },
    ageDetailsGrid: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      marginTop: 20,
      paddingVertical: 15,
      borderTopWidth: 1,
      borderTopColor: colors.primaryLight + '50', // Subtle border
    },
    ageDetailItem: {
      alignItems: 'center',
    },
    ageDetailValue: {
      fontSize: IS_SMALL_SCREEN ? 30 : 36,
      fontWeight: '900',
      color: '#FFFFFF',
    },
    ageDetailLabel: {
      fontSize: 15,
      color: '#E0E7FF',
      marginTop: 4,
      fontWeight: '600',
    },
    ageMetaContainer: {
      marginTop: 25,
      padding: 15,
      backgroundColor: colors.primaryLight + '30',
      borderRadius: 12,
    },
    ageMetaRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 8,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.primaryLight + '30',
    },
    ageMetaRowLast: {
      borderBottomWidth: 0,
    },
    ageMetaLabel: {
      fontSize: 15,
      color: '#FFFFFF',
      fontWeight: '600',
      flexDirection: 'row',
      alignItems: 'center',
    },
    ageMetaValue: {
      fontSize: 16,
      color: '#FFFFFF',
      fontWeight: '700',
    },
    ageMetaIcon: {
      marginRight: 5,
    },

    metricsHeader: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 15,
      borderBottomWidth: 3,
      borderBottomColor: colors.primaryLight + '50', // More prominent separator
      paddingBottom: 5,
    },
    metricsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
    },
    metricCard: {
      width: IS_SMALL_SCREEN ? '100%' : '48%',
      borderRadius: 18, // Nicer corners
      padding: 18,
      marginBottom: 15,
      elevation: 3,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.15,
      shadowRadius: 7,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
    },
    metricHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 10,
    },
    metricIcon: {
      fontSize: 22,
      marginRight: 10,
    },
    metricTitle: {
      fontSize: 14,
      fontWeight: '700',
      color: colors.secondaryText,
    },
    metricValue: {
      fontSize: IS_SMALL_SCREEN ? 28 : 32, // Larger metric value
      fontWeight: '900',
      color: colors.text,
    },
    metricUnit: {
      fontSize: 15,
      color: colors.secondaryText,
      marginTop: 2,
      fontWeight: '500',
    },
    pinkCard: {
      backgroundColor: colors.accent + '15',
      borderColor: colors.accent,
    },
    blueCard: {
      backgroundColor: colors.primary + '15',
      borderColor: colors.primary,
    },
    shareButton: {
      height: 52,
      backgroundColor: colors.accent, // Use accent color for share
      borderRadius: 15,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 30, // More space
      marginBottom: 10,
      elevation: 5,
      shadowColor: colors.accent,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 5,
    },
    shareButtonIcon: {
      fontSize: 20,
      marginRight: 10,
      color: '#FFFFFF',
    },
    shareButtonText: {
      color: '#FFFFFF',
      fontSize: 17,
      fontWeight: '700',
    },

    // Settings & Tools Styles
    settingsScrollContent: {
      flexGrow: 1,
      paddingBottom: 20,
    },
    settingsSectionTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.primary,
      marginTop: 30,
      marginBottom: 15,
      paddingBottom: 8,
      borderBottomWidth: 2,
      borderBottomColor: colors.border,
    },
    pageLink: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingVertical: 18, // More padding
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    lastPageLink: {
      borderBottomWidth: 0,
    },
    pageLinkText: {
      fontSize: 17,
      color: colors.text,
      fontWeight: '500',
    },
    pageLinkIcon: {
      fontSize: 20,
      color: colors.secondaryText,
    },
    versionText: {
      textAlign: 'center',
      color: colors.secondaryText,
      fontSize: 13,
      marginTop: 40,
    },

    // Tools Screen
    toolCard: {
      flexDirection: 'row',
      alignItems: 'center',
      padding: 20, // Larger padding
      marginBottom: 15,
      backgroundColor: colors.cardBackground,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 5,
      elevation: 2,
    },
    toolIcon: {
      fontSize: 32,
      marginRight: 15,
      color: colors.primary,
    },
    toolTextContainer: {
      flex: 1,
    },
    toolTitle: {
      fontSize: 18,
      fontWeight: '800',
      color: colors.text,
    },
    toolSubtitle: {
      fontSize: 13,
      color: colors.secondaryText,
      marginTop: 4,
    },
    toolNavIcon: {
      fontSize: 22,
      color: colors.secondaryText,
      marginLeft: 10,
    },

    // Date Difference Tool specific styles
    toolContent: {
      flexGrow: 1,
      paddingBottom: 20,
      paddingTop: 10,
    },
    toolHeader: {
      alignItems: 'flex-start',
      marginBottom: 30,
    },
    toolHeaderTitle: {
      fontSize: IS_SMALL_SCREEN ? 26 : 30,
      fontWeight: '800',
      color: colors.primary,
      marginBottom: 4,
    },
    toolHeaderSubtitle: {
      fontSize: 16,
      color: colors.secondaryText,
    },
    toolCalculateButton: {
      height: 55,
      borderRadius: 15,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 20,
      marginBottom: 20,
    },
    diffResultContainer: {
      padding: 25,
      borderRadius: 20,
      backgroundColor: colors.cardBackground,
      borderWidth: 1,
      borderColor: colors.primaryLight + '50',
      marginTop: 30,
      elevation: 5,
      shadowColor: colors.primary,
      shadowOpacity: 0.1,
      shadowRadius: 10,
    },
    diffWarning: {
      color: colors.accent,
      marginBottom: 15,
      fontWeight: '700',
      textAlign: 'center',
      fontSize: 15,
    },
    diffResultTitle: {
      fontSize: 20,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 15,
      textAlign: 'center',
    },
    diffTimeContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      alignItems: 'baseline',
      marginBottom: 15,
      padding: 10,
      backgroundColor: colors.primary + '10', // Light background for the main result
      borderRadius: 10,
    },
    diffTimeValue: {
      fontSize: 40, // Larger time value
      fontWeight: '900',
      color: colors.primary,
      marginHorizontal: 5,
      lineHeight: 40,
    },
    diffTimeLabel: {
      fontSize: 16,
      color: colors.secondaryText,
      marginRight: 15,
      fontWeight: '600',
    },
    diffTotalDays: {
      fontSize: 16,
      color: colors.text,
      textAlign: 'center',
      marginTop: 15,
      lineHeight: 24,
      fontWeight: '600',
      paddingTop: 10,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },

    // Legal pages
    legalContent: {
      paddingBottom: 40,
      paddingTop: 10,
    },
    legalTitle: {
      fontSize: 26,
      fontWeight: '800',
      color: colors.text,
      marginBottom: 20,
    },
    legalText: {
      fontSize: 16,
      color: colors.secondaryText,
      lineHeight: 24,
      marginBottom: 15,
    },
    legalDate: {
      fontSize: 13,
      color: colors.secondaryText,
      marginTop: 20,
      fontStyle: 'italic',
    }
  });
};


// --- II. UTILITY FUNCTIONS (Same as before, correct and optimized) ---

/**
 * Calculates the Zodiac Sign based on Date object.
 * @param {Date} date - The Date object (DOB).
 * @returns {string} The Zodiac Sign.
 */
const getZodiacSign = (date) => {
  const day = date.getDate();
  const month = date.getMonth() + 1;

  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return "Aquarius ♒";
  if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return "Pisces ♓";
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return "Aries ♈";
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return "Taurus ♉";
  if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return "Gemini ♊";
  if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return "Cancer ♋";
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return "Leo ♌";
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return "Virgo ♍";
  if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return "Libra ♎";
  if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return "Scorpio ♏";
  if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return "Sagittarius ♐";
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return "Capricorn ♑";
  return "Unknown";
};

/**
 * Normalizes a date string to a UTC Date object representing the start of the day.
 * This is crucial for accurate day/time difference calculations.
 * @param {string} dateStr - Date string (YYYY-MM-DD).
 * @returns {Date} Normalized UTC Date object.
 */
const toUTCDate = (dateStr) => {
  if (!dateStr || dateStr.length !== 10) return new Date(NaN);
  const dateParts = dateStr.split('-');
  if (dateParts.length !== 3) return new Date(NaN);
  // Using Date.UTC to create a UTC date from YYYY, MM (0-indexed), DD
  const year = parseInt(dateParts[0]);
  const month = parseInt(dateParts[1]) - 1;
  const day = parseInt(dateParts[2]);

  if (isNaN(year) || isNaN(month) || isNaN(day) || month < 0 || month > 11 || day < 1 || day > 31) return new Date(NaN);

  const date = new Date(Date.UTC(year, month, day));
  // Final validation check to ensure the date is not invalid (e.g., Feb 30th)
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month || date.getUTCDate() !== day) return new Date(NaN);

  return date;
};

/**
 * Calculates comprehensive age data from a Date of Birth string.
 * @param {string} dobStr - Date of Birth string (YYYY-MM-DD).
 * @param {string | null} currentStr - Optional current date string.
 * @returns {object | null} Age data object or null on error.
 */
const calculateAgeData = (dobStr, currentStr) => {
  const dobDate = toUTCDate(dobStr);
  const todayStr = new Date().toISOString().split('T')[0];
  const currentDate = currentStr ? toUTCDate(currentStr) : toUTCDate(todayStr);

  if (isNaN(dobDate.getTime()) || isNaN(currentDate.getTime())) {
    return null;
  }

  if (dobDate.getTime() > currentDate.getTime()) {
    return { error: 'DOB cannot be in the future!' };
  }

  // --- 1. Exact Age (Years, Months, Days) ---
  let years = currentDate.getUTCFullYear() - dobDate.getUTCFullYear();
  let months = currentDate.getUTCMonth() - dobDate.getUTCMonth();
  let days = currentDate.getUTCDate() - dobDate.getUTCDate();

  if (days < 0) {
    months--;
    const tempDate = new Date(currentDate.getTime());
    // Move to the last day of the month before the current date's month
    tempDate.setUTCDate(0); // This gets the last day of the previous month
    const daysInPrevMonth = tempDate.getUTCDate();
    days += daysInPrevMonth;
  }

  if (months < 0) {
    years--;
    months += 12;
  }

  // --- 2. Total Days/Time Lived ---
  const msPerDay = 1000 * 60 * 60 * 24;
  // Calculate difference based on start of the day for *exact* day count
  const totalMillisecondsLived = currentDate.getTime() - dobDate.getTime();

  // For total time lived, calculate total days precisely
  const totalDaysLived = Math.floor(totalMillisecondsLived / msPerDay);
  const totalWeeksLived = Math.floor(totalDaysLived / 7);
  // Total time in hours/minutes/seconds can be slightly off due to DST shifts if not careful,
  // but for the magnitude of life-long age, these are good approximations.
  const totalHoursLived = Math.floor(totalMillisecondsLived / (1000 * 60 * 60));
  const totalMinutesLived = Math.floor(totalMillisecondsLived / (1000 * 60));
  const totalSecondsLived = Math.floor(totalMillisecondsLived / 1000);

  // --- 3. Next Birthday Countdown ---
  let nextBday = new Date(Date.UTC(currentDate.getUTCFullYear(), dobDate.getUTCMonth(), dobDate.getUTCDate()));

  // If nextBday is before currentDate, move to next year.
  // We use < 0 instead of <= because we want to count the current day as 0 days away if it is the birthday.
  const timeDifferenceToCheck = nextBday.getTime() - currentDate.getTime();
  if (timeDifferenceToCheck < 0) {
    nextBday.setUTCFullYear(currentDate.getUTCFullYear() + 1);
  }

  // Recalculate diff after potential year adjustment
  const diffTime = nextBday.getTime() - currentDate.getTime();
  const nextBdayDays = Math.ceil(diffTime / msPerDay);

  // --- 4. Zodiac Sign & Day of the Week Born On ---
  // Using local date for calculations that depend on local calendar logic (Zodiac, Day of Week)
  // Re-parse the DOB string into a local date object
  const localDobDate = new Date(dobStr + 'T00:00:00');
  const zodiacSign = getZodiacSign(localDobDate);
  const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const dayOfWeekBornOn = daysOfWeek[localDobDate.getDay()];

  // --- 5. Percentage of Current Year Lived ---
  const currentYear = currentDate.getUTCFullYear();
  const startOfYear = toUTCDate(currentYear + '-01-01');
  const endOfYear = toUTCDate((currentYear + 1) + '-01-01');

  const totalMsInYear = endOfYear.getTime() - startOfYear.getTime();
  const msPassedThisYear = currentDate.getTime() - startOfYear.getTime();
  const percentageOfYearLived = (msPassedThisYear / totalMsInYear * 100).toFixed(2);


  return {
    years,
    months,
    days,
    totalDaysLived,
    totalWeeksLived,
    totalHoursLived,
    totalMinutesLived,
    totalSecondsLived,
    nextBdayDays,
    zodiacSign,
    dayOfWeekBornOn,
    percentageOfYearLived,
    // Store original dates for context
    dob: dobStr,
    asOf: currentStr || todayStr,
  };
};

/**
 * Calculates the difference between two dates.
 * @param {string} date1Str - First date string (YYYY-MM-DD).
 * @param {string} date2Str - Second date string (YYYY-MM-DD).
 * @returns {object | null} Difference data object or null on error.
 */
const calculateDateDifference = (date1Str, date2Str) => {
    const date1 = toUTCDate(date1Str);
    const date2 = toUTCDate(date2Str);

    if (isNaN(date1.getTime()) || isNaN(date2.getTime())) {
        return null;
    }

    // Determine start and end date
    const isReversed = date1.getTime() > date2.getTime();
    const startDate = isReversed ? date2 : date1;
    const endDate = isReversed ? date1 : date2;
    const date1Label = date1Str;
    const date2Label = date2Str;

    // --- 1. Total Difference in Days/Time ---
    const msPerDay = 1000 * 60 * 60 * 24;
    const totalMilliseconds = endDate.getTime() - startDate.getTime();
    const totalDays = Math.floor(totalMilliseconds / msPerDay);
    const totalWeeks = Math.floor(totalDays / 7);

    // --- 2. Difference in Years, Months, Days (for display) ---
    let years = endDate.getUTCFullYear() - startDate.getUTCFullYear();
    let months = endDate.getUTCMonth() - startDate.getUTCMonth();
    let days = endDate.getUTCDate() - startDate.getUTCDate();

    if (days < 0) {
        months--;
        const tempDate = new Date(endDate.getTime());
        tempDate.setUTCDate(0); // Last day of previous month
        const daysInPrevMonth = tempDate.getUTCDate();
        days += daysInPrevMonth;
    }

    if (months < 0) {
        years--;
        months += 12;
        // Fix for negative months when calculating year/month/day difference
        if (months === 12 && years < 0) {
            years = 0;
            months = 0;
            days = 0;
        }
    }

    return {
        years: Math.max(0, years),
        months: Math.max(0, months),
        days: Math.max(0, days),
        totalDays,
        totalWeeks,
        isReversed,
        date1Label,
        date2Label,
    };
};

// --- III. REUSABLE COMPONENTS ---

/**
 * Custom Date Input Component (Better UX/Accessibility)
 */
const DateInput = React.memo(({ label, icon, value, onChangeText, placeholder, styles, onSubmitEditing }) => {
    // FIX: Accessing the color property from a defined style object
    // This line is where the original error occurred if 'styles' was undefined.
    const placeholderColor = styles.secondaryTextColor.color;

    return (
        <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>
                <Text style={styles.inputIcon}>{icon}</Text> {label}
            </Text>
            <TextInput
                style={styles.textInput}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={placeholderColor}
                maxLength={10}
                keyboardType={Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'default'}
                autoCapitalize="none"
                textContentType={label.includes('Birth') ? "birthdate" : "none"}
                onSubmitEditing={onSubmitEditing}
            />
        </View>
    );
});


/**
 * App Header with Theme Toggle
 */
const AppHeader = React.memo(({ theme, toggleTheme, styles }) => {
  const icon = theme === 'dark' ? EMOJIS.Sun : EMOJIS.Moon;
  const title = "AgeMate";

  return (
    <View style={styles.appHeader}>
      <Text style={styles.appTitle}>{title}</Text>
      <TouchableOpacity
        onPress={toggleTheme}
        style={styles.themeToggle}
        accessibilityLabel="Toggle theme"
        accessibilityRole="button"
      >
        <Text style={styles.themeIcon}>{icon}</Text>
      </TouchableOpacity>
    </View>
  );
});

/**
 * Reusable Metric Card Component
 */
const MetricCard = React.memo(({ icon, title, value, unit, style, styles }) => (
  <View style={[styles.metricCard, style]}>
    <View style={styles.metricHeader}>
      <Text style={[styles.metricIcon, { color: style.borderColor }]}>{icon}</Text>
      <Text style={styles.metricTitle}>{title}</Text>
    </View>
    <Text style={styles.metricValue}>
      {typeof value === 'number' ? value.toLocaleString() : value}
    </Text>
    <Text style={styles.metricUnit}>{unit}</Text>
  </View>
));

/**
 * Age Summary Card Component
 */
const AgeCard = React.memo(({ results, styles }) => {
    if (!results || results.error) return null;

    return (
      <View style={styles.ageCardContainer}>
        <View style={styles.ageHeader}>
          <Text style={styles.ageIcon}>👶</Text>
          <Text style={styles.ageTitle}>Your Exact Age (As of {results.asOf})</Text>
        </View>

        <Text style={styles.ageMainValue}>
          {results.years} <Text style={styles.ageUnitText}>Years</Text>
        </Text>

        <View style={styles.ageDetailsGrid}>
          <View style={styles.ageDetailItem}>
            <Text style={styles.ageDetailValue}>{results.months}</Text>
            <Text style={styles.ageDetailLabel}>Months</Text>
          </View>
          <View style={styles.ageDetailItem}>
            <Text style={styles.ageDetailValue}>{results.days}</Text>
            <Text style={styles.ageDetailLabel}>Days</Text>
          </View>
        </View>

        {/* Zodiac Sign & Day Born */}
        <View style={styles.ageMetaContainer}>
          <View style={styles.ageMetaRow}>
            <Text style={styles.ageMetaLabel}>
              <Text style={styles.ageMetaIcon}>☀️</Text> Zodiac Sign:
            </Text>
            <Text style={styles.ageMetaValue}>{results.zodiacSign}</Text>
          </View>
          <View style={styles.ageMetaRow}>
            <Text style={styles.ageMetaLabel}>
              <Text style={styles.ageMetaIcon}>#️⃣</Text> Born On:
            </Text>
            <Text style={styles.ageMetaValue}>{results.dayOfWeekBornOn}</Text>
          </View>
          <View style={[styles.ageMetaRow, styles.ageMetaRowLast]}>
            <Text style={styles.ageMetaLabel}>
              <Text style={styles.ageMetaIcon}>🎁</Text> Next Birthday In:
            </Text>
            <Text style={styles.ageMetaValue}>
                {results.nextBdayDays} Day{results.nextBdayDays !== 1 ? 's' : ''}
            </Text>
          </View>
        </View>
      </View>
    );
});

/**
 * Bottom Tab Bar Component
 */
const BottomTabBar = React.memo(({ activeTab, onTabPress, styles }) => {
    const tabs = useMemo(() => ([
      { name: 'Home', icon: EMOJIS.Home, screen: 'home' },
      { name: 'Tools', icon: EMOJIS.Tools, screen: 'tools' },
      { name: 'Settings', icon: EMOJIS.Settings, screen: 'settings' },
    ]), []);

    // Adjust height calculation for smaller screens for better fit
    const TAB_BAR_HEIGHT = 150 + (Platform.OS === 'ios' ? 20 : 0);

    return (
        <View style={[styles.tabBarContainer, { height: TAB_BAR_HEIGHT }]}>
            {tabs.map((tab) => (
                <TouchableOpacity
                    key={tab.screen}
                    style={styles.tabItem}
                    onPress={() => onTabPress(tab.screen)}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: activeTab === tab.screen }}
                    accessibilityLabel={`Go to ${tab.name}`}
                >
                    <Text style={[
                        styles.tabIcon,
                        activeTab === tab.screen && styles.tabIconActive
                    ]}>{tab.icon}</Text>
                    <Text style={[
                        styles.tabLabel,
                        activeTab === tab.screen && styles.tabLabelActive
                    ]}>{tab.name}</Text>
                </TouchableOpacity>
            ))}
        </View>
    );
});


// --- IV. SCREENS ---

/**
 * The main screen for Age Calculation input.
 */
const HomeScreen = React.memo(({ setResults, setDob, dob, handleNavigation, styles }) => {
    const today = useMemo(() => new Date().toISOString().split('T')[0], []);
    const [currentDate, setCurrentDate] = useState(today);
    const [error, setError] = useState('');

    // Check if dates are valid YYYY-MM-DD format and not empty
    const isValidDate = (dateStr) => dateStr && dateStr.length === 10 && !isNaN(toUTCDate(dateStr).getTime());
    const canCalculate = isValidDate(dob) && isValidDate(currentDate);

    const handleCalculate = useCallback(() => {
        setError('');
        const calculatedResults = calculateAgeData(dob, currentDate);

        if (!calculatedResults) {
            setError('Invalid date format. Please use YYYY-MM-DD (e.g., 1990-05-15).');
            return;
        }
        if (calculatedResults.error) {
            setError(calculatedResults.error);
            return;
        }

        setResults(calculatedResults);
        handleNavigation('ageResult');
    }, [dob, currentDate, setResults, handleNavigation]);

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.screenContainer}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Welcome to AgeMate</Text>
                <Text style={styles.headerTitle}>Age Calculator</Text>
                <Text style={styles.headerSubtitle}>Find your exact age in years, months, and days!</Text>
            </View>

            {error ? (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>
                        <Text style={{ fontSize: 20, marginRight: 5 }}>{EMOJIS.Error} </Text>
                        {error}
                    </Text>
                </View>
            ) : null}

            <DateInput
                label="Date of Birth (DOB)"
                icon={EMOJIS.DOB}
                value={dob}
                onChangeText={setDob}
                placeholder="YYYY-MM-DD (e.g., 1990-05-15)"
                styles={styles}
            />

            <DateInput
                label={`Age As Of (Today is ${today})`}
                icon={EMOJIS.AsOf}
                value={currentDate}
                onChangeText={setCurrentDate}
                placeholder="YYYY-MM-DD (e.g., 2025-12-02)"
                styles={styles}
                onSubmitEditing={handleCalculate}
            />

            <TouchableOpacity
                style={[
                    styles.calculateButton,
                    styles.buttonPrimary,
                    !canCalculate && styles.buttonDisabled,
                ]}
                onPress={handleCalculate}
                disabled={!canCalculate}
                accessibilityLabel="Calculate Age"
                accessibilityRole="button"
            >
                <Text style={styles.calculateButtonText}>
                    <Text style={{ fontSize: 20 }}>{EMOJIS.Calculator}</Text> Calculate
                </Text>
            </TouchableOpacity>

        </ScrollView>
    );
});

/**
 * Screen to display age calculation results.
 */
const ResultScreen = React.memo(({ results, handleNavigation, styles }) => {
    if (!results || results.error) {
        // Fallback or handle initial state gracefully
        useEffect(() => {
            if (!results) handleNavigation('home');
        }, [results, handleNavigation]);
        return null;
    }

    const shareAge = useCallback(async () => {
        const message = `I am ${results.years} years, ${results.months} months, and ${results.days} days old as of ${results.asOf}! (Born on ${results.dob}). My zodiac sign is ${results.zodiacSign}. #AgeMate`;
        try {
            await Share.share({
                message: message,
            });
        } catch (error) {
            console.error('Share failed:', error.message);
        }
    }, [results]);

    const metricsData = useMemo(() => ([
        { icon: EMOJIS.Day, title: 'Total Days Lived', value: results.totalDaysLived, unit: 'Days', style: styles.blueCard },
        { icon: EMOJIS.Week, title: 'Total Weeks Lived', value: results.totalWeeksLived, unit: 'Weeks', style: styles.pinkCard },
        { icon: EMOJIS.Hour, title: 'Total Hours Lived', value: results.totalHoursLived, unit: 'Hours', style: styles.pinkCard },
        { icon: EMOJIS.Minute, title: 'Total Minutes Lived', value: results.totalMinutesLived, unit: 'Minutes', style: styles.blueCard },
        { icon: EMOJIS.Second, title: 'Total Seconds Lived', value: results.totalSecondsLived, unit: 'Seconds', style: styles.blueCard },
        { icon: EMOJIS.YearPercent, title: 'Current Year Progress', value: results.percentageOfYearLived + '%', unit: 'of the Year passed', style: styles.pinkCard },
    ]), [results, styles.blueCard, styles.pinkCard]);

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.screenContainer}>
            <View style={styles.resultHeader}>
                <TouchableOpacity onPress={() => handleNavigation('home')} style={styles.backButton}>
                    <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                    <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.resultTitle}>Age Report</Text>
                <View style={{ width: 50 }} />
            </View>

            <AgeCard results={results} styles={styles} />

            <Text style={styles.metricsHeader}>Time Breakdown & Fun Facts</Text>
            <View style={styles.metricsGrid}>
                {metricsData.map((metric, index) => (
                    <MetricCard key={index} {...metric} styles={styles} />
                ))}
            </View>

            <TouchableOpacity
                style={styles.shareButton}
                onPress={shareAge}
                accessibilityLabel="Share your age"
                accessibilityRole="button"
            >
                <Text style={styles.shareButtonIcon}>{EMOJIS.Share}</Text>
                <Text style={styles.shareButtonText}>Share Your Age</Text>
            </TouchableOpacity>
        </ScrollView>
    );
});


/**
 * Date Difference Tool Screen.
 */
const DateDifferenceScreen = React.memo(({ handleNavigation, styles }) => {
    const today = useMemo(() => new Date().toISOString().split('T')[0], []);
    const [date1, setDate1] = useState('');
    const [date2, setDate2] = useState(today);
    const [diffResults, setDiffResults] = useState(null);
    const [error, setError] = useState('');

    const isValidDate = (dateStr) => dateStr && dateStr.length === 10 && !isNaN(toUTCDate(dateStr).getTime());
    const canCalculate = isValidDate(date1) && isValidDate(date2);

    const handleCalculateDiff = useCallback(() => {
        setError('');
        const results = calculateDateDifference(date1, date2);

        if (!results) {
            setError('Invalid date format. Please use YYYY-MM-DD.');
            setDiffResults(null);
            return;
        }

        setDiffResults(results);
    }, [date1, date2]);

    const handleShare = useCallback(async () => {
        if (!diffResults) return;
        const { years, months, days, totalDays, date1Label, date2Label, isReversed } = diffResults;

        const message = isReversed
            ? `The difference between ${date2Label} and ${date1Label} is exactly ${years} years, ${months} months, and ${days} days (${totalDays.toLocaleString()} total days).`
            : `The difference between ${date1Label} and ${date2Label} is exactly ${years} years, ${months} months, and ${days} days (${totalDays.toLocaleString()} total days).`;

        try {
            await Share.share({ message });
        } catch (e) {
            console.error('Share failed:', e.message);
        }
    }, [diffResults]);

    return (
        <ScrollView contentContainerStyle={styles.toolContent} style={styles.screenContainer}>
            <View style={styles.resultHeader}>
                <TouchableOpacity onPress={() => handleNavigation('tools')} style={styles.backButton}>
                    <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                    <Text style={styles.backButtonText}>Back</Text>
                </TouchableOpacity>
                <Text style={styles.resultTitle}>Date Difference</Text>
                <View style={{ width: 50 }} />
            </View>

            <View style={styles.toolHeader}>
                <Text style={styles.toolHeaderTitle}>Time Between Dates</Text>
                <Text style={styles.toolHeaderSubtitle}>Calculate the exact difference in years, months, and days.</Text>
            </View>

            {error ? (
                <View style={styles.errorBox}>
                    <Text style={styles.errorText}>
                        <Text style={{ fontSize: 20, marginRight: 5 }}>{EMOJIS.Error} </Text>
                        {error}
                    </Text>
                </View>
            ) : null}

            <DateInput
                label="Start Date"
                icon="1️⃣"
                value={date1}
                onChangeText={setDate1}
                placeholder="YYYY-MM-DD"
                styles={styles}
            />

            <DateInput
                label="End Date"
                icon="2️⃣"
                value={date2}
                onChangeText={setDate2}
                placeholder="YYYY-MM-DD"
                styles={styles}
                onSubmitEditing={handleCalculateDiff}
            />

            <TouchableOpacity
                style={[
                    styles.calculateButton,
                    styles.buttonPrimary,
                    styles.toolCalculateButton,
                    !canCalculate && styles.buttonDisabled,
                ]}
                onPress={handleCalculateDiff}
                disabled={!canCalculate}
                accessibilityLabel="Calculate Difference"
                accessibilityRole="button"
            >
                <Text style={styles.calculateButtonText}>
                    <Text style={{ fontSize: 20 }}>{EMOJIS.DateDiff}</Text> Calculate Difference
                </Text>
            </TouchableOpacity>

            {diffResults && (
                <View style={styles.diffResultContainer}>
                    {diffResults.isReversed && (
                        <Text style={styles.diffWarning}>
                            ⚠️ Calculating difference from {diffResults.date2Label} to {diffResults.date1Label}.
                        </Text>
                    )}
                    <Text style={styles.diffResultTitle}>Exact Time Duration</Text>
                    <View style={styles.diffTimeContainer}>
                        {diffResults.years > 0 && <><Text style={styles.diffTimeValue}>{diffResults.years}</Text><Text style={styles.diffTimeLabel}>Years</Text></>}
                        {diffResults.months > 0 && <><Text style={styles.diffTimeValue}>{diffResults.months}</Text><Text style={styles.diffTimeLabel}>Months</Text></>}
                        <Text style={styles.diffTimeValue}>{diffResults.days}</Text><Text style={styles.diffTimeLabel}>Days</Text>
                    </View>
                    <Text style={styles.diffTotalDays}>
                        This is a total span of
                        <Text style={{ color: styles.primaryTextColor, fontWeight: '900' }}> {diffResults.totalDays.toLocaleString()} </Text>
                        days ({diffResults.totalWeeks.toLocaleString()} weeks).
                    </Text>

                    <TouchableOpacity
                        style={styles.shareButton}
                        onPress={handleShare}
                        accessibilityLabel="Share result"
                        accessibilityRole="button"
                    >
                        <Text style={styles.shareButtonIcon}>{EMOJIS.Share}</Text>
                        <Text style={styles.shareButtonText}>Share Result</Text>
                    </TouchableOpacity>
                </View>
            )}
        </ScrollView>
    );
});


/**
 * Tools List Screen.
 */
const ToolsScreen = React.memo(({ handleNavigation, styles }) => {
    const toolsList = useMemo(() => ([
        {
            name: 'Date Difference Calculator',
            subtitle: 'Find the number of days, weeks, months, and years between two dates.',
            icon: EMOJIS.DateDiff,
            screen: 'dateDiffTool',
        },
        // Add future tools here
    ]), []);

    return (
        <ScrollView contentContainerStyle={styles.scrollContent} style={styles.screenContainer}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>More Time Utilities</Text>
                <Text style={styles.headerTitle}>AgeMate Tools</Text>
                <Text style={styles.headerSubtitle}>Explore advanced time calculation features.</Text>
            </View>

            {toolsList.map((tool) => (
                <TouchableOpacity
                    key={tool.screen}
                    style={styles.toolCard}
                    onPress={() => handleNavigation(tool.screen)}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${tool.name}`}
                >
                    <Text style={styles.toolIcon}>{tool.icon}</Text>
                    <View style={styles.toolTextContainer}>
                        <Text style={styles.toolTitle}>{tool.name}</Text>
                        <Text style={styles.toolSubtitle}>{tool.subtitle}</Text>
                    </View>
                    <Text style={styles.toolNavIcon}>{EMOJIS.Back}</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>
    );
});


/**
 * Privacy Policy Content Screen.
 */
const PrivacyPolicyScreen = React.memo(({ handleNavigation, styles }) => (
    <ScrollView contentContainerStyle={styles.legalContent} style={styles.screenContainer}>
        <View style={styles.resultHeader}>
            <TouchableOpacity onPress={() => handleNavigation('settings')} style={styles.backButton}>
                <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                <Text style={styles.backButtonText}>Settings</Text>
            </TouchableOpacity>
            <Text style={styles.resultTitle}>Privacy Policy</Text>
            <View style={{ width: 50 }} />
        </View>

        <Text style={styles.legalTitle}>Data Privacy & Usage</Text>

        <Text style={styles.legalText}>
            AgeMate – Exact Age Calculator is a fully offline application. All date inputs such as Date of Birth 
            and As-Of Date are processed directly on your device. The app does not collect, store, transmit, or 
            share any personal data.
        </Text>

        <Text style={styles.legalText}>
            This application does not connect to the internet, does not use third-party services, and does not 
            include advertising or analytics. All calculations and preferences remain strictly on your device.
        </Text>

        <Text style={styles.legalText}>
            AgeMate may read your device's system theme (light or dark mode) to adjust its appearance accordingly. 
            This preference is handled locally and does not involve any data collection or transmission.
        </Text>

        <Text style={styles.legalText}>
            As an offline tool, AgeMate ensures that your privacy is fully protected at all times, as no external 
            servers or online systems are involved in its operation.
        </Text>

        <Text style={styles.legalDate}>
            Last updated: Dec 2, 2025
        </Text>
    </ScrollView>
));

/**
 * About App Content Screen.
 */
const AboutScreen = React.memo(({ handleNavigation, styles }) => (
    <ScrollView contentContainerStyle={styles.legalContent} style={styles.screenContainer}>
        <View style={styles.resultHeader}>
            <TouchableOpacity onPress={() => handleNavigation('settings')} style={styles.backButton}>
                <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                <Text style={styles.backButtonText}>Settings</Text>
            </TouchableOpacity>
            <Text style={styles.resultTitle}>About AgeMate</Text>
            <View style={{ width: 50 }} />
        </View>

        <Text style={styles.legalTitle}>About This App</Text>

        <Text style={styles.legalText}>
            AgeMate – Exact Age Calculator is designed to provide highly accurate age calculations by considering 
            leap years, varying month lengths, and precise day-by-day differences. Our goal is to offer a simple, 
            reliable, and user-friendly tool for age and date calculations.
        </Text>

        <Text style={styles.legalText}>
            The core feature of AgeMate is the Age Calculator, which delivers your exact age in years, months, and days. 
            It can also display additional insights such as total days lived, weeks lived, minutes lived, and even your 
            zodiac sign.
        </Text>

        <Text style={styles.legalText}>
            The Date Difference Tool allows you to find the exact time span between any two dates, making it useful for 
            events, timelines, reminders, planning, and general date-based calculations.
        </Text>

        <Text style={styles.legalText}>
            AgeMate is built to work smoothly offline, with performance-optimized calculations and an interface that 
            adapts automatically to your device’s light or dark mode.
        </Text>

        <Text style={styles.versionText}>
            Version 1.0.0
        </Text>
    </ScrollView>
));

/**
 * Settings Screen.
 */
const SettingsScreen = React.memo(({ theme, toggleTheme, handleNavigation, styles }) => {
    return (
        <ScrollView contentContainerStyle={styles.settingsScrollContent} style={styles.screenContainer}>
            <View style={styles.header}>
                <Text style={styles.welcomeText}>Configure Application</Text>
                <Text style={styles.headerTitle}>Settings</Text>
                <Text style={styles.headerSubtitle}>Customize your AgeMate experience.</Text>
            </View>

            <Text style={styles.settingsSectionTitle}>Appearance</Text>
            <TouchableOpacity style={styles.pageLink} onPress={toggleTheme}>
                <Text style={styles.pageLinkText}>
                    Theme ({theme === 'dark' ? 'Dark' : 'Light'})
                </Text>
                <Text style={styles.pageLinkIcon}>
                    {theme === 'dark' ? EMOJIS.Moon : EMOJIS.Sun}
                </Text>
            </TouchableOpacity>

            <Text style={styles.settingsSectionTitle}>Legal & Info</Text>
            <TouchableOpacity style={styles.pageLink} onPress={() => handleNavigation('privacyPolicy')}>
                <Text style={styles.pageLinkText}>
                    <Text style={{ marginRight: 5 }}>{EMOJIS.Privacy}</Text> Privacy Policy
                </Text>
                <Text style={styles.pageLinkIcon}>{EMOJIS.Back}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.pageLink, styles.lastPageLink]} onPress={() => handleNavigation('about')}>
                <Text style={styles.pageLinkText}>
                    <Text style={{ marginRight: 5 }}>{EMOJIS.About}</Text> About This App
                </Text>
                <Text style={styles.pageLinkIcon}>{EMOJIS.Back}</Text>
            </TouchableOpacity>
             <TouchableOpacity style={[styles.pageLink, styles.lastPageLink]} onPress={() => handleNavigation('termsConditions')}>
                <Text style={styles.pageLinkText}>
                    <Text style={{ marginRight: 5 }}>{EMOJIS.Check}</Text> Terms & Conditions
                </Text>
                <Text style={styles.pageLinkIcon}>{EMOJIS.Back}</Text>
            </TouchableOpacity>
             <TouchableOpacity style={[styles.pageLink, styles.lastPageLink]} onPress={() => handleNavigation('contactUs')}>
                <Text style={styles.pageLinkText}>
                    <Text style={{ marginRight: 5 }}>{EMOJIS.Contact}</Text> Contact Us
                </Text>
                <Text style={styles.pageLinkIcon}>{EMOJIS.Back}</Text>
            </TouchableOpacity>

            <Text style={styles.versionText}>AgeMate v1.0.0</Text>
        </ScrollView>
    );
});

// Terms and Conditions, Other Screens can be added similarly.

const TermsConditionsScreen = React.memo(({ handleNavigation, styles }) => (
    <ScrollView contentContainerStyle={styles.legalContent} style={styles.screenContainer}>
        <View style={styles.resultHeader}>
            <TouchableOpacity onPress={() => handleNavigation('settings')} style={styles.backButton}>
                <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                <Text style={styles.backButtonText}>Settings</Text>
            </TouchableOpacity>
            <Text style={styles.resultTitle}>Terms & Conditions</Text>
            <View style={{ width: 50 }} />
        </View>

        <Text style={styles.legalTitle}>Acceptance of Terms</Text>
        <Text style={styles.legalText}>
            By using AgeMate – Exact Age Calculator, you agree to these Terms & Conditions. 
            If you do not agree with any part of these terms, please discontinue using the application.
        </Text>

        <Text style={styles.legalTitle}>Use of the Application</Text>
        <Text style={styles.legalText}>
            AgeMate is intended for personal and informational purposes only. The results generated by the 
            app depend solely on the dates entered by the user. While we strive for accuracy, these results 
            should not be considered official, legal, medical, or professional advice.
        </Text>

        <Text style={styles.legalTitle}>Offline Operation</Text>
        <Text style={styles.legalText}>
            AgeMate is a fully offline application. It does not access the internet, does not send or receive 
            any data, and does not utilize any external servers or online services.
        </Text>

        <Text style={styles.legalTitle}>Limitation of Liability</Text>
        <Text style={styles.legalText}>
            AgeMate and its developers are not responsible for any inaccuracies, damages, losses, or 
            consequences arising from the use of the app or reliance on its calculations. You agree to use 
            the application at your own risk.
        </Text>

        <Text style={styles.legalTitle}>Modifications</Text>
        <Text style={styles.legalText}>
            We may update or modify these Terms & Conditions at any time to reflect improvements, changes, 
            or compliance updates. Continued use of the application after changes indicates your acceptance 
            of the updated terms.
        </Text>

        <Text style={styles.legalDate}>
            Last updated: Dec 2, 2025
        </Text>
    </ScrollView>
));

//ContactScreen, FAQScreen, etc. can be added similarly.

const ContactUsScreen = React.memo(({ handleNavigation, styles }) => (
    <ScrollView contentContainerStyle={styles.legalContent} style={styles.screenContainer}>
        <View style={styles.resultHeader}>
            <TouchableOpacity onPress={() => handleNavigation('settings')} style={styles.backButton}>
                <Text style={styles.backButtonIcon}>{EMOJIS.Back}</Text>
                <Text style={styles.backButtonText}>Settings</Text>
            </TouchableOpacity>
            <Text style={styles.resultTitle}>Contact Us</Text>
            <View style={{ width: 50 }} />
        </View>

        <Text style={styles.legalTitle}>We’re Here to Help</Text>
        <Text style={styles.legalText}>
            If you have questions, suggestions, or feedback regarding AgeMate – Exact Age Calculator,
            feel free to reach out to us anytime. We value your input and aim to improve the app continuously.
        </Text>

        <Text style={styles.legalTitle}>Email Support</Text>
        <Text style={styles.legalText}>
            You can contact us via email at:
        </Text>

        <Text style={[styles.legalText, { fontWeight: 'bold', marginTop: 4 }]}>
            support.agemate@gmail.com
        </Text>

        <Text style={styles.legalText}>
            We typically respond within 24–48 hours.
        </Text>

        <Text style={styles.legalDate}>
            Last updated: Dec 2, 2025
        </Text>
    </ScrollView>
));

// --- V. MAIN APP CONTAINER ---

/**
 * Main App Component (Root of the application).
 */
export default function App() {
    const systemTheme = useColorScheme();
    const [theme, setTheme] = useState(systemTheme || 'light');
    const [activeScreen, setActiveScreen] = useState('home');
    const [dob, setDob] = useState('1990-01-01'); // Default DOB for easy testing
    const [results, setResults] = useState(null);

    // Dynamically generate styles based on the current theme
    const styles = useMemo(() => getThemeStyles(theme), [theme]);

    const toggleTheme = useCallback(() => {
        setTheme(currentTheme => (currentTheme === 'light' ? 'dark' : 'light'));
    }, []);

    const handleNavigation = useCallback((screen) => {
        setActiveScreen(screen);
    }, []);

    // Effect to calculate initial age data when component mounts or DOB changes
    useEffect(() => {
        // Calculate initial results so ResultScreen doesn't crash if navigated directly
        const today = new Date().toISOString().split('T')[0];
        const initialResults = calculateAgeData(dob, today);
        if (initialResults && !initialResults.error) {
            setResults(initialResults);
        }
    }, [dob]);


    const renderScreen = useCallback(() => {
        switch (activeScreen) {
            case 'home':
                return (
                    <HomeScreen
                        setResults={setResults}
                        setDob={setDob}
                        dob={dob}
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'ageResult':
                return (
                    <ResultScreen
                        results={results}
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'tools':
                return (
                    <ToolsScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'dateDiffTool':
                return (
                    <DateDifferenceScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'settings':
                return (
                    <SettingsScreen
                        theme={theme}
                        toggleTheme={toggleTheme}
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'privacyPolicy':
                return (
                    <PrivacyPolicyScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'about':
                return (
                    <AboutScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );

            case 'termsConditions':
                return (
                    <TermsConditionsScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );
            case 'contactUs':
                return (
                    <ContactUsScreen
                        handleNavigation={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                );  
            default:
                return (
                    <HomeScreen
                        setResults={setResults}
                        setDob={setDob}
                        dob={dob}
                        handleNavigation={handleNavigation}
                        styles={styles}
                    />
                );
        }
    }, [activeScreen, dob, results, handleNavigation, styles, theme, toggleTheme]);


    // Determine if the bottom tab bar should be shown
    const isMainScreen = ['home', 'tools', 'settings'].includes(activeScreen);

    return (
        <View style={styles.appContainer}>
            <View style={styles.cardWrapper}>
                <AppHeader theme={theme} toggleTheme={toggleTheme} styles={styles} />
                {renderScreen()}
                {isMainScreen && (
                    <BottomTabBar
                        activeTab={activeScreen}
                        onTabPress={handleNavigation}
                        styles={styles} // Pass styles correctly
                    />
                )}
            </View>
        </View>
    );
}