export interface AptitudeQuestion {
  id: string;
  question: string;
  topic: string;
  subtopic: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  options: string[];
  correctAnswer: number;
  explanation: string;
  points: number;
  tags: string[];
}

export const aptitudeQuestions: AptitudeQuestion[] = [
  // Percentages
  { id: 'apt-1', question: 'What is 15% of 200?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Easy', options: ['20', '30', '25', '35'], correctAnswer: 1, explanation: '15% of 200 = (15/100) × 200 = 30.', points: 10, tags: ['percentages'] },
  { id: 'apt-2', question: 'A number increased by 20% gives 96. What is the number?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Easy', options: ['80', '75', '70', '85'], correctAnswer: 0, explanation: 'Let x be the number. x × 1.20 = 96 → x = 80.', points: 10, tags: ['percentages'] },
  { id: 'apt-3', question: 'If the price of an item is reduced by 25%, by what percentage must the new price be increased to restore the original price?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Medium', options: ['25%', '33.33%', '30%', '20%'], correctAnswer: 1, explanation: 'If price drops to 75%, to restore to 100%: increase = 25/75 × 100 = 33.33%.', points: 15, tags: ['percentages'] },
  { id: 'apt-4', question: 'A student scored 360 marks out of 500. What percentage did they score?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Easy', options: ['72%', '70%', '75%', '68%'], correctAnswer: 0, explanation: '(360/500) × 100 = 72%.', points: 10, tags: ['percentages'] },
  { id: 'apt-5', question: 'A salary is first increased by 10% and then decreased by 10%. What is the net change?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Medium', options: ['No change', '1% increase', '1% decrease', '2% decrease'], correctAnswer: 2, explanation: 'Net change = +10 - 10 - (10×10)/100 = -1%. A 1% decrease.', points: 15, tags: ['percentages'] },

  // Profit & Loss
  { id: 'apt-6', question: 'A man buys an article for $50 and sells it for $60. What is his profit percentage?', topic: 'Quantitative Aptitude', subtopic: 'Profit & Loss', difficulty: 'Easy', options: ['10%', '20%', '15%', '25%'], correctAnswer: 1, explanation: 'Profit = $10. Profit% = (10/50) × 100 = 20%.', points: 10, tags: ['profit-loss'] },
  { id: 'apt-7', question: 'A shopkeeper sells an item at a loss of 10%. If he had sold it for $50 more, he would have gained 10%. What is the cost price?', topic: 'Quantitative Aptitude', subtopic: 'Profit & Loss', difficulty: 'Medium', options: ['$200', '$250', '$300', '$150'], correctAnswer: 1, explanation: '20% of CP = $50 → CP = $250.', points: 15, tags: ['profit-loss'] },
  { id: 'apt-8', question: 'If the cost price of 10 articles equals the selling price of 8 articles, what is the profit or loss percentage?', topic: 'Quantitative Aptitude', subtopic: 'Profit & Loss', difficulty: 'Hard', options: ['25% profit', '20% profit', '25% loss', '20% loss'], correctAnswer: 0, explanation: '10CP = 8SP → SP/CP = 10/8 = 1.25 → 25% profit.', points: 20, tags: ['profit-loss'] },
  { id: 'apt-9', question: 'A trader marks his goods 40% above cost and allows a 10% discount. What is his profit percentage?', topic: 'Quantitative Aptitude', subtopic: 'Profit & Loss', difficulty: 'Medium', options: ['26%', '30%', '24%', '20%'], correctAnswer: 0, explanation: 'SP = 1.40 × 0.90 = 1.26 × CP → 26% profit.', points: 15, tags: ['profit-loss'] },

  // Ratio & Proportion
  { id: 'apt-10', question: 'If a:b = 2:3 and b:c = 4:5, find a:c.', topic: 'Quantitative Aptitude', subtopic: 'Ratio', difficulty: 'Easy', options: ['8:15', '2:5', '3:5', '8:12'], correctAnswer: 0, explanation: 'a:b = 2:3, b:c = 4:5 → a:c = (2×4):(3×5) = 8:15.', points: 10, tags: ['ratio'] },
  { id: 'apt-11', question: 'Divide $1200 in the ratio 2:3:1. What is the largest share?', topic: 'Quantitative Aptitude', subtopic: 'Ratio', difficulty: 'Easy', options: ['$400', '$600', '$200', '$500'], correctAnswer: 1, explanation: 'Total parts = 6. Largest = (3/6) × 1200 = $600.', points: 10, tags: ['ratio'] },
  { id: 'apt-12', question: 'Two numbers are in the ratio 3:5. If 9 is subtracted from each, the ratio becomes 12:23. Find the smaller number.', topic: 'Quantitative Aptitude', subtopic: 'Ratio', difficulty: 'Hard', options: ['27', '33', '45', '55'], correctAnswer: 1, explanation: 'Let numbers be 3x, 5x. (3x-9)/(5x-9) = 12/23. Solving: x=11. Smaller = 33.', points: 20, tags: ['ratio'] },

  // Average
  { id: 'apt-13', question: 'The average of 5 numbers is 18. If one number is removed, the average becomes 16. What is the removed number?', topic: 'Quantitative Aptitude', subtopic: 'Average', difficulty: 'Easy', options: ['24', '26', '20', '22'], correctAnswer: 1, explanation: 'Sum of 5 = 90. Sum of 4 = 64. Removed = 90 - 64 = 26.', points: 10, tags: ['average'] },
  { id: 'apt-14', question: 'The average age of 30 students is 12 years. If the teacher\'s age is included, the average becomes 13. What is the teacher\'s age?', topic: 'Quantitative Aptitude', subtopic: 'Average', difficulty: 'Medium', options: ['40', '43', '45', '42'], correctAnswer: 1, explanation: 'Sum of 30 = 360. Sum of 31 = 403. Teacher = 403 - 360 = 43.', points: 15, tags: ['average'] },
  { id: 'apt-15', question: 'The average of 3 consecutive even numbers is 10. What is the largest number?', topic: 'Quantitative Aptitude', subtopic: 'Average', difficulty: 'Easy', options: ['10', '12', '14', '8'], correctAnswer: 1, explanation: 'Numbers are 8, 10, 12. Average = 10. Largest = 12.', points: 10, tags: ['average'] },

  // Time & Work
  { id: 'apt-16', question: 'A can do a job in 10 days, B in 15 days. How many days will they take together?', topic: 'Quantitative Aptitude', subtopic: 'Time & Work', difficulty: 'Easy', options: ['6', '5', '8', '7'], correctAnswer: 0, explanation: 'Combined rate = 1/10 + 1/15 = 1/6. So 6 days.', points: 10, tags: ['time-work'] },
  { id: 'apt-17', question: 'A and B together can finish a job in 8 days. B alone can do it in 12 days. How long will A alone take?', topic: 'Quantitative Aptitude', subtopic: 'Time & Work', difficulty: 'Medium', options: ['20 days', '24 days', '16 days', '18 days'], correctAnswer: 1, explanation: 'A\'s rate = 1/8 - 1/12 = 1/24. So 24 days.', points: 15, tags: ['time-work'] },
  { id: 'apt-18', question: 'If 12 men can complete a work in 8 days, how many men are needed to complete it in 6 days?', topic: 'Quantitative Aptitude', subtopic: 'Time & Work', difficulty: 'Medium', options: ['14', '16', '18', '15'], correctAnswer: 1, explanation: '12 × 8 = 6 × x → x = 16.', points: 15, tags: ['time-work'] },

  // Time Speed Distance
  { id: 'apt-19', question: 'A car travels at 60 km/h for 2 hours and at 80 km/h for 3 hours. What is the average speed?', topic: 'Quantitative Aptitude', subtopic: 'Time Speed Distance', difficulty: 'Medium', options: ['70 km/h', '72 km/h', '68 km/h', '75 km/h'], correctAnswer: 1, explanation: 'Total distance = 120 + 240 = 360. Total time = 5. Avg = 72 km/h.', points: 15, tags: ['tsd'] },
  { id: 'apt-20', question: 'A train 150m long passes a pole in 15 seconds. What is the speed of the train?', topic: 'Quantitative Aptitude', subtopic: 'Time Speed Distance', difficulty: 'Easy', options: ['30 km/h', '36 km/h', '40 km/h', '25 km/h'], correctAnswer: 1, explanation: 'Speed = 150/15 = 10 m/s = 36 km/h.', points: 10, tags: ['tsd'] },
  { id: 'apt-21', question: 'Two trains approach each other at 40 km/h and 60 km/h. They are 100 km apart. In how many hours will they meet?', topic: 'Quantitative Aptitude', subtopic: 'Time Speed Distance', difficulty: 'Medium', options: ['1 hour', '1.5 hours', '2 hours', '0.5 hours'], correctAnswer: 0, explanation: 'Relative speed = 100 km/h. Time = 100/100 = 1 hour.', points: 15, tags: ['tsd'] },

  // Simple Interest
  { id: 'apt-22', question: 'Find the simple interest on $1000 at 5% per annum for 3 years.', topic: 'Quantitative Aptitude', subtopic: 'Simple Interest', difficulty: 'Easy', options: ['$150', '$120', '$100', '$180'], correctAnswer: 0, explanation: 'SI = P × R × T / 100 = 1000 × 5 × 3 / 100 = $150.', points: 10, tags: ['simple-interest'] },
  { id: 'apt-23', question: 'A sum of money doubles in 8 years at simple interest. What is the rate of interest?', topic: 'Quantitative Aptitude', subtopic: 'Simple Interest', difficulty: 'Medium', options: ['10%', '12.5%', '15%', '8%'], correctAnswer: 1, explanation: 'SI = P. P × R × 8 / 100 = P → R = 100/8 = 12.5%.', points: 15, tags: ['simple-interest'] },

  // Compound Interest
  { id: 'apt-24', question: 'Find the compound interest on $5000 at 10% per annum for 2 years.', topic: 'Quantitative Aptitude', subtopic: 'Compound Interest', difficulty: 'Medium', options: ['$1050', '$1000', '$1100', '$950'], correctAnswer: 0, explanation: 'CI = 5000 × (1.1)^2 - 5000 = 6050 - 5000 = $1050.', points: 15, tags: ['compound-interest'] },
  { id: 'apt-25', question: 'What is the difference between SI and CI on $2000 at 10% for 2 years?', topic: 'Quantitative Aptitude', subtopic: 'Compound Interest', difficulty: 'Hard', options: ['$20', '$10', '$15', '$25'], correctAnswer: 0, explanation: 'Difference = P × (R/100)^2 = 2000 × 0.01 = $20.', points: 20, tags: ['compound-interest'] },

  // Number Systems
  { id: 'apt-26', question: 'What is the HCF of 24 and 36?', topic: 'Quantitative Aptitude', subtopic: 'HCF/LCM', difficulty: 'Easy', options: ['12', '6', '8', '4'], correctAnswer: 0, explanation: 'HCF(24,36) = 12.', points: 10, tags: ['hcf-lcm'] },
  { id: 'apt-27', question: 'What is the LCM of 12, 15, and 20?', topic: 'Quantitative Aptitude', subtopic: 'HCF/LCM', difficulty: 'Medium', options: ['40', '60', '80', '120'], correctAnswer: 1, explanation: 'LCM(12,15,20) = 60.', points: 15, tags: ['hcf-lcm'] },
  { id: 'apt-28', question: 'A number when divided by 5 leaves remainder 3. What is the remainder when the square of this number is divided by 5?', topic: 'Quantitative Aptitude', subtopic: 'Number Systems', difficulty: 'Medium', options: ['4', '3', '9', '1'], correctAnswer: 0, explanation: 'Number = 5k+3. Square mod 5 = 9 mod 5 = 4.', points: 15, tags: ['number-systems'] },

  // Probability
  { id: 'apt-29', question: 'A coin is tossed 3 times. What is the probability of getting exactly 2 heads?', topic: 'Quantitative Aptitude', subtopic: 'Probability', difficulty: 'Medium', options: ['3/8', '1/4', '1/2', '3/4'], correctAnswer: 0, explanation: 'C(3,2) = 3 favorable out of 8 total → 3/8.', points: 15, tags: ['probability'] },
  { id: 'apt-30', question: 'Two dice are rolled. What is the probability that the sum is 7?', topic: 'Quantitative Aptitude', subtopic: 'Probability', difficulty: 'Medium', options: ['1/6', '1/8', '1/12', '5/36'], correctAnswer: 0, explanation: '6 combinations out of 36 → 6/36 = 1/6.', points: 15, tags: ['probability'] },
  { id: 'apt-31', question: 'A bag has 4 red and 6 blue balls. Two are drawn at random. What is the probability both are red?', topic: 'Quantitative Aptitude', subtopic: 'Probability', difficulty: 'Hard', options: ['2/15', '1/15', '4/45', '1/5'], correctAnswer: 0, explanation: 'C(4,2)/C(10,2) = 6/45 = 2/15.', points: 20, tags: ['probability'] },

  // Permutations & Combinations
  { id: 'apt-32', question: 'How many ways can 5 people be arranged in a row?', topic: 'Quantitative Aptitude', subtopic: 'Permutations', difficulty: 'Easy', options: ['120', '60', '24', '720'], correctAnswer: 0, explanation: '5! = 120.', points: 10, tags: ['permutations'] },
  { id: 'apt-33', question: 'How many ways can a committee of 3 be chosen from 8 people?', topic: 'Quantitative Aptitude', subtopic: 'Combinations', difficulty: 'Medium', options: ['56', '24', '336', '48'], correctAnswer: 0, explanation: 'C(8,3) = 56.', points: 15, tags: ['combinations'] },
  { id: 'apt-34', question: 'In how many ways can the letters of the word "LEVEL" be arranged?', topic: 'Quantitative Aptitude', subtopic: 'Permutations', difficulty: 'Hard', options: ['60', '120', '30', '20'], correctAnswer: 0, explanation: '5!/(2!×2!) = 120/4 = 30. Wait: L,E,V,E,L → 5!/(2!×2!) = 30.', points: 20, tags: ['permutations'] },

  // Data Interpretation
  { id: 'apt-35', question: 'If a company\'s revenue grew from $2M to $5M over 5 years, what is the average annual growth rate (approx)?', topic: 'Data Interpretation', subtopic: 'Advanced DI', difficulty: 'Hard', options: ['20%', '25%', '15%', '10%'], correctAnswer: 0, explanation: 'CAGR = (5/2)^(1/5) - 1 ≈ 20.1%.', points: 20, tags: ['di'] },

  // Logical Reasoning
  { id: 'apt-36', question: 'If all roses are flowers and some flowers fade quickly, which statement must be true?', topic: 'Logical Reasoning', subtopic: 'Syllogisms', difficulty: 'Medium', options: ['All roses fade quickly', 'Some roses may fade quickly', 'No roses fade quickly', 'All flowers are roses'], correctAnswer: 1, explanation: 'We cannot be certain all roses fade, but some may since some flowers do.', points: 15, tags: ['syllogisms'] },
  { id: 'apt-37', question: 'Pointing to a photo, a man said, "She is the daughter of my grandfather\'s only son." How is she related to him?', topic: 'Logical Reasoning', subtopic: 'Blood Relations', difficulty: 'Medium', options: ['Sister', 'Daughter', 'Aunt', 'Cousin'], correctAnswer: 0, explanation: 'Grandfather\'s only son = his father. Father\'s daughter = his sister.', points: 15, tags: ['blood-relations'] },
  { id: 'apt-38', question: 'Find the next number in the series: 2, 6, 12, 20, 30, ?', topic: 'Logical Reasoning', subtopic: 'Sequences', difficulty: 'Easy', options: ['40', '42', '44', '38'], correctAnswer: 1, explanation: 'Differences: 4,6,8,10,12 → next = 30+12 = 42.', points: 10, tags: ['sequences'] },
  { id: 'apt-39', question: 'If FRIEND is coded as GSJFOE, how is CANDLE coded?', topic: 'Logical Reasoning', subtopic: 'Coding-Decoding', difficulty: 'Medium', options: ['DBOEMF', 'DBOEMG', 'DCOEMF', 'DBPEMF'], correctAnswer: 0, explanation: 'Each letter shifts by +1. C→D, A→B, N→O, D→E, L→M, E→F.', points: 15, tags: ['coding-decoding'] },
  { id: 'apt-40', question: 'A clock shows 3:15. What is the angle between the hour and minute hands?', topic: 'Logical Reasoning', subtopic: 'Clocks', difficulty: 'Hard', options: ['7.5°', '0°', '15°', '10°'], correctAnswer: 0, explanation: 'Minute hand at 90°. Hour hand at 97.5°. Difference = 7.5°.', points: 20, tags: ['clocks'] },
  { id: 'apt-41', question: 'If today is Monday, what day will it be 100 days from now?', topic: 'Logical Reasoning', subtopic: 'Calendars', difficulty: 'Medium', options: ['Wednesday', 'Tuesday', 'Thursday', 'Friday'], correctAnswer: 0, explanation: '100 mod 7 = 2. Monday + 2 = Wednesday.', points: 15, tags: ['calendars'] },
  { id: 'apt-42', question: 'A is north of B. C is east of B. D is south of C. What is the direction of D from A?', topic: 'Logical Reasoning', subtopic: 'Puzzles', difficulty: 'Medium', options: ['South-East', 'South-West', 'East', 'North-East'], correctAnswer: 0, explanation: 'D is south of C (east of B), so D is SE of A.', points: 15, tags: ['puzzles'] },
  { id: 'apt-43', question: 'In a class, 60% pass math, 70% pass English, and 40% pass both. What percentage passed at least one subject?', topic: 'Logical Reasoning', subtopic: 'Puzzles', difficulty: 'Medium', options: ['90%', '80%', '85%', '75%'], correctAnswer: 0, explanation: 'P(A∪B) = 60 + 70 - 40 = 90%.', points: 15, tags: ['puzzles'] },

  // More Quantitative
  { id: 'apt-44', question: 'The sum of three consecutive integers is 72. What is the largest?', topic: 'Quantitative Aptitude', subtopic: 'Number Systems', difficulty: 'Easy', options: ['25', '24', '26', '23'], correctAnswer: 0, explanation: 'Numbers: 23, 24, 25. Largest = 25.', points: 10, tags: ['number-systems'] },
  { id: 'apt-45', question: 'A rectangle has length 12 and width 8. What is its perimeter?', topic: 'Quantitative Aptitude', subtopic: 'Number Systems', difficulty: 'Easy', options: ['40', '96', '20', '48'], correctAnswer: 0, explanation: 'Perimeter = 2(12+8) = 40.', points: 10, tags: ['geometry'] },
  { id: 'apt-46', question: 'If x + 1/x = 3, find x² + 1/x².', topic: 'Quantitative Aptitude', subtopic: 'Number Systems', difficulty: 'Hard', options: ['7', '9', '5', '11'], correctAnswer: 0, explanation: '(x+1/x)² = 9 = x²+2+1/x² → x²+1/x² = 7.', points: 20, tags: ['algebra'] },
  { id: 'apt-47', question: 'A pipe can fill a tank in 6 hours, another can drain it in 10 hours. If both are open, how long to fill the tank?', topic: 'Quantitative Aptitude', subtopic: 'Time & Work', difficulty: 'Hard', options: ['15 hours', '12 hours', '10 hours', '8 hours'], correctAnswer: 0, explanation: 'Net rate = 1/6 - 1/10 = 1/15. So 15 hours.', points: 20, tags: ['time-work'] },
  { id: 'apt-48', question: 'What is 0.25 × 0.20?', topic: 'Quantitative Aptitude', subtopic: 'Percentages', difficulty: 'Easy', options: ['0.05', '0.45', '0.045', '0.5'], correctAnswer: 0, explanation: '0.25 × 0.20 = 0.05.', points: 10, tags: ['decimals'] },
  { id: 'apt-49', question: 'If the ratio of the ages of A and B is 4:3 and A is 24, how old is B?', topic: 'Quantitative Aptitude', subtopic: 'Ratio', difficulty: 'Easy', options: ['18', '20', '16', '22'], correctAnswer: 0, explanation: '4/3 = 24/x → x = 18.', points: 10, tags: ['ratio'] },
  { id: 'apt-50', question: 'A shop offers "Buy 3 Get 1 Free." What is the effective discount percentage?', topic: 'Quantitative Aptitude', subtopic: 'Profit & Loss', difficulty: 'Medium', options: ['25%', '33.33%', '20%', '30%'], correctAnswer: 0, explanation: 'Pay for 3, get 4. Discount = 1/4 = 25%.', points: 15, tags: ['profit-loss'] },
];

export const aptitudeTopics = [
  'Percentages', 'Profit & Loss', 'Ratio', 'Average', 'Time & Work',
  'Time Speed Distance', 'Simple Interest', 'Compound Interest',
  'HCF/LCM', 'Number Systems', 'Probability', 'Permutations',
  'Combinations', 'Data Interpretation', 'Syllogisms', 'Blood Relations',
  'Sequences', 'Coding-Decoding', 'Clocks', 'Calendars', 'Puzzles'
];
