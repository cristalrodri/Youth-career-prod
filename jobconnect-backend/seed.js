import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Job from './models/Job.js';
import LearningPath from './models/LearningPath.js';

dotenv.config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB Connected');
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

const seedData = async () => {
  try {
    await connectDB();

    //clear existing data
    await User.deleteMany();
    await Job.deleteMany();
    await LearningPath.deleteMany();

    console.log('Cleared existing data');

    //create users
    const students = await User.create([
      {
        name: 'Brian Ochieng',
        email: 'brian@student.com',
        password: 'password123',
        role: 'student',
        university: 'University of Nairobi',
        course: 'BSc IT',
        graduationYear: 2026,
        location: 'Nairobi',
        skills: [
          { name: 'React', level: 80, category: 'Frontend' },
          { name: 'Node.js', level: 65, category: 'Backend' },
          { name: 'PostgreSQL', level: 50, category: 'Database' },
          { name: 'TypeScript', level: 30, category: 'Programming' },
          { name: 'Testing', level: 25, category: 'Quality' }
        ]
      },
      {
        name: 'Mary Wanjiku',
        email: 'mary@student.com',
        password: 'password123',
        role: 'student',
        university: 'Strathmore University',
        course: 'Computer Science',
        graduationYear: 2025,
        location: 'Nairobi',
        skills: [
          { name: 'Python', level: 75, category: 'Programming' },
          { name: 'Django', level: 60, category: 'Backend' },
          { name: 'React', level: 55, category: 'Frontend' }
        ]
      }
    ]);

    const employers = await User.create([
      {
        name: 'John Kamau',
        email: 'hr@safaricom.com',
        password: 'password123',
        role: 'employer',
        company: {
          name: 'Safaricom',
          website: 'https://safaricom.co.ke',
          industry: 'Telecommunications',
          size: '1000+',
          description: 'Leading telecommunications company in Kenya'
        }
      },
      {
        name: 'Grace Mwangi',
        email: 'hr@andela.com',
        password: 'password123',
        role: 'employer',
        company: {
          name: 'Andela',
          website: 'https://andela.com',
          industry: 'Technology',
          size: '500-1000',
          description: 'Global talent network connecting skilled developers with companies'
        }
      },
      {
        name: 'David Otieno',
        email: 'hr@kcb.com',
        password: 'password123',
        role: 'employer',
        company: {
          name: 'KCB Bank',
          website: 'https://kcbgroup.com',
          industry: 'Banking',
          size: '1000+',
          description: 'Leading bank in East Africa'
        }
      }
    ]);

    const mentors = await User.create([
      {
        name: 'Amina Kariuki',
        email: 'amina@mentor.com',
        password: 'password123',
        role: 'mentor',
        mentorProfile: {
          title: 'Senior Engineer',
          currentCompany: 'Safaricom',
          yearsOfExperience: 8,
          expertise: ['React', 'System design', 'Career'],
          bio: 'I mentor students who want to break into tech at Kenya\'s top companies.',
          hourlyRate: 0,
          rating: 4.8,
          totalSessions: 32,
          isVerified: true,
          availability: [
            { day: 'Thursday', slots: ['3:00 PM'] },
            { day: 'Saturday', slots: ['10:00 AM', '2:00 PM'] }
          ]
        }
      },
      {
        name: 'James Mutua',
        email: 'james@mentor.com',
        password: 'password123',
        role: 'mentor',
        mentorProfile: {
          title: 'Product Manager',
          currentCompany: 'Andela',
          yearsOfExperience: 6,
          expertise: ['Product strategy', 'Interviews'],
          bio: 'I help engineers transition into product roles and ace interviews at scale-ups.',
          hourlyRate: 500,
          rating: 4.7,
          totalSessions: 18,
          isVerified: true
        }
      },
      {
        name: 'Faith Wambui',
        email: 'faith@mentor.com',
        password: 'password123',
        role: 'mentor',
        mentorProfile: {
          title: 'UX Designer',
          currentCompany: 'Cellulant',
          yearsOfExperience: 5,
          expertise: ['Figma', 'Portfolio review'],
          bio: 'I review portfolios and help young designers land their first UX role.',
          hourlyRate: 0,
          rating: 5.0,
          totalSessions: 26,
          isVerified: true
        }
      },
      {
        name: 'David Otieno',
        email: 'david@mentor.com',
        password: 'password123',
        role: 'mentor',
        mentorProfile: {
          title: 'Data Engineer',
          currentCompany: 'M-Kopa',
          yearsOfExperience: 7,
          expertise: ['Python', 'SQL', 'Data career'],
          bio: 'Specialises in helping students break into data engineering and analytics.',
          hourlyRate: 300,
          rating: 4.8,
          totalSessions: 15,
          isVerified: true
        }
      },
      {
        name: 'Grace Njeri',
        email: 'grace@mentor.com',
        password: 'password123',
        role: 'mentor',
        mentorProfile: {
          title: 'Engineering Lead',
          currentCompany: 'Equity Bank',
          yearsOfExperience: 10,
          expertise: ['Backend', 'Java', 'Leadership'],
          bio: 'Passionate about growing the next generation of women in engineering.',
          hourlyRate: 0,
          rating: 4.9,
          totalSessions: 40,
          isVerified: true
        }
      }
    ]);

    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@jobconnect.com',
      password: 'admin123',
      role: 'admin'
    });

    console.log('Users created');

    // Create jobs
    await Job.create([
      {
        employer: employers[0]._id,
        title: 'Junior React Developer',
        company: {
          name: 'Safaricom',
          logo: 'https://via.placeholder.com/100',
          website: 'https://safaricom.co.ke'
        },
        description: 'Build and maintain web products used by 40M+ subscribers across East Africa.',
        requirements: [
          '1+ years experience with React',
          'Understanding of REST APIs',
          'Experience with Git version control',
          'Bachelor\'s degree in Computer Science or related field'
        ],
        responsibilities: [
          'Develop responsive web applications',
          'Collaborate with backend developers and designers',
          'Write clean, maintainable code',
          'Participate in code reviews'
        ],
        skills: [
          { name: 'React', required: true, level: 'intermediate' },
          { name: 'Node.js', required: false, level: 'beginner' },
          { name: 'REST APIs', required: true, level: 'intermediate' }
        ],
        experienceLevel: 'entry-level',
        employmentType: 'full-time',
        location: {
          city: 'Nairobi',
          country: 'Kenya',
          remote: false
        },
        salary: {
          min: 60000,
          max: 80000,
          currency: 'KSh',
          period: 'month'
        },
        benefits: ['Health insurance', 'Learning budget', 'Flexible hours'],
        status: 'active'
      },
      {
        employer: employers[1]._id,
        title: 'Frontend Engineer',
        company: {
          name: 'Andela',
          logo: 'https://via.placeholder.com/100',
          website: 'https://andela.com'
        },
        description: 'Join our global team building products for international clients.',
        requirements: [
          '2+ years experience with Vue.js or React',
          'Strong JavaScript fundamentals',
          'Experience with TypeScript',
          'Remote work experience preferred'
        ],
        responsibilities: [
          'Build modern web applications',
          'Work with international teams',
          'Mentor junior developers',
          'Contribute to technical decisions'
        ],
        skills: [
          { name: 'Vue.js', required: true, level: 'intermediate' },
          { name: 'TypeScript', required: true, level: 'intermediate' },
          { name: 'GraphQL', required: false, level: 'beginner' }
        ],
        experienceLevel: 'entry-level',
        employmentType: 'full-time',
        location: {
          city: 'Nairobi',
          country: 'Kenya',
          remote: true
        },
        salary: {
          min: 1200,
          max: 1800,
          currency: '$',
          period: 'month'
        },
        benefits: ['Remote work', 'Equipment stipend', 'Health insurance', 'Professional development'],
        status: 'active'
      },
      {
        employer: employers[2]._id,
        title: 'Software Intern',
        company: {
          name: 'KCB Bank',
          logo: 'https://via.placeholder.com/100',
          website: 'https://kcbgroup.com'
        },
        description: 'Internship program for students and recent graduates.',
        requirements: [
          'Currently pursuing or recently completed degree in IT/CS',
          'Basic knowledge of Python or Java',
          'Familiarity with SQL',
          'Strong problem-solving skills'
        ],
        responsibilities: [
          'Assist in software development projects',
          'Write and test code',
          'Document technical processes',
          'Learn from senior developers'
        ],
        skills: [
          { name: 'Python', required: false, level: 'beginner' },
          { name: 'SQL', required: true, level: 'beginner' },
          { name: 'Django', required: false, level: 'beginner' }
        ],
        experienceLevel: 'internship',
        employmentType: 'internship',
        location: {
          city: 'Nairobi',
          country: 'Kenya',
          remote: false
        },
        salary: {
          min: 25000,
          max: 25000,
          currency: 'KSh',
          period: 'month'
        },
        status: 'active'
      },
      {
        employer: employers[0]._id,
        title: 'Mobile Developer (React Native)',
        company: {
          name: 'Safaricom',
          logo: 'https://via.placeholder.com/100'
        },
        description: 'Build mobile applications for millions of users.',
        skills: [
          { name: 'React Native', required: true, level: 'intermediate' },
          { name: 'JavaScript', required: true, level: 'intermediate' }
        ],
        experienceLevel: 'entry-level',
        employmentType: 'full-time',
        location: { city: 'Nairobi', country: 'Kenya', remote: false },
        salary: { min: 70000, max: 90000, currency: 'KSh', period: 'month' },
        status: 'active'
      }
    ]);

    console.log('Jobs created');

    // Create learning paths
    await LearningPath.create([
      {
        title: 'TypeScript mastery',
        description: 'Closes your biggest gap vs. 94% jobs require it',
        skills: ['TypeScript', 'JavaScript'],
        difficulty: 'intermediate',
        estimatedHours: 8,
        modules: [
          {
            title: 'TypeScript Basics',
            description: 'Learn the fundamentals',
            order: 1,
            resources: [
              {
                type: 'course',
                title: 'TypeScript for Beginners',
                url: 'https://youtube.com/watch?v=BwuLxPH8IDs',
                platform: 'YouTube',
                duration: 180,
                free: true
              },
              {
                type: 'article',
                title: 'TypeScript Handbook',
                url: 'https://www.typescriptlang.org/docs/handbook/intro.html',
                platform: 'Official Docs',
                free: true
              }
            ]
          },
          {
            title: 'Advanced Types',
            description: 'Master complex types',
            order: 2,
            resources: [
              {
                type: 'course',
                title: 'Advanced TypeScript',
                url: 'https://www.youtube.com/watch?v=hBk4nV7q6-w',
                platform: 'YouTube',
                duration: 120,
                free: true
              }
            ]
          }
        ]
      },
      {
        title: 'CI/CD with GitHub Actions',
        description: 'Growing fast in KE market',
        skills: ['CI/CD', 'DevOps', 'Git'],
        difficulty: 'intermediate',
        estimatedHours: 6,
        modules: [
          {
            title: 'GitHub Actions Intro',
            order: 1,
            resources: [
              {
                type: 'course',
                title: 'GitHub Actions Tutorial',
                url: 'https://www.youtube.com/watch?v=R8_veQiYBjI',
                platform: 'YouTube',
                duration: 90,
                free: true
              }
            ]
          }
        ]
      },
      {
        title: 'Testing with Jest & RTL',
        description: 'Required for sr roles',
        skills: ['Testing', 'Jest', 'React'],
        difficulty: 'intermediate',
        estimatedHours: 5,
        modules: [
          {
            title: 'Jest Fundamentals',
            order: 1,
            resources: [
              {
                type: 'course',
                title: 'Jest Crash Course',
                url: 'https://www.youtube.com/watch?v=7r4xVDI2vho',
                platform: 'YouTube',
                duration: 60,
                free: true
              }
            ]
          }
        ]
      }
    ]);

    console.log('Learning paths created');
    console.log('\n=== Seed Data Complete ===');
    console.log('\nTest Accounts:');
    console.log('Student: brian@student.com / password123');
    console.log('Employer: hr@safaricom.com / password123');
    console.log('Mentor: amina@mentor.com / password123');
    console.log('Admin: admin@jobconnect.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
};

seedData();
