import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';

// Manual loading of .env.local
try {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const envFile = fs.readFileSync(envPath, 'utf8');
    envFile.split('\n').forEach((line) => {
      const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
      if (match) {
        const key = match[1];
        let value = match[2] || '';
        if (value.startsWith('"') && value.endsWith('"')) {
          value = value.substring(1, value.length - 1);
        }
        process.env[key] = value;
      }
    });
  }
} catch (e) {
  console.error('Failed to load .env.local', e);
}

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Error: MONGODB_URI is not defined in .env.local');
  process.exit(1);
}

// Inline definition of User schema to avoid import configuration path issues
const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function run() {
  const args = process.argv.slice(2);
  if (args.length < 3) {
    console.log('Usage: npx ts-node scripts/createAdmin.ts <name> <email> <password>');
    process.exit(1);
  }

  const [name, email, password] = args;
  const emailLower = email.toLowerCase().trim();

  try {
    console.log('Connecting to database...');
    await mongoose.connect(MONGODB_URI!);

    console.log(`Checking if user ${emailLower} exists...`);
    let user = await User.findOne({ email: emailLower });

    if (user) {
      console.log('User already exists. Updating role to admin...');
      user.role = 'admin';
      await user.save();
      console.log(`Successfully updated ${emailLower} to admin!`);
    } else {
      console.log('User does not exist. Creating a new admin user...');
      const hashedPassword = await bcrypt.hash(password, 10);
      user = await User.create({
        name: name.trim(),
        email: emailLower,
        password: hashedPassword,
        role: 'admin',
      });
      console.log(`Successfully created admin user: ${user.name} (${user.email})!`);
    }
  } catch (error) {
    console.error('Error creating admin user:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from database.');
  }
}

run();
