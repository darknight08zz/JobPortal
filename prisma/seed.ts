import { PrismaClient, Role, JobType, ApplicationStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seeding...");

  // 1. Clear existing data (optional but recommended for a clean seed)
  // Due to Cascade deletes in schema.prisma, deleting Users clears almost everything.
  await prisma.user.deleteMany();
  console.log("🗑️  Cleaned existing database.");

  // 2. Hash passwords
  const hashedPassword = await bcrypt.hash("password123", 10);

  // 3. Create Sample Employer
  const employer1 = await prisma.user.create({
    data: {
      name: "Acme Corp Admin",
      email: "employer@example.com",
      password: hashedPassword,
      role: Role.EMPLOYER,
      employerProfile: {
        create: {
          companyName: "Acme Corp",
          companyWebsite: "https://acme.corp",
          industry: "Technology",
          companySize: "51–200",
          location: "San Francisco, CA",
          description: "A leading innovator in the gadget and rocket-powered roller skates industry.",
          contactPerson: "Wile E. Coyote",
          phone: "+1 555-0123",
        },
      },
    },
    include: { employerProfile: true },
  });
  console.log("🏢 Created employer: employer@example.com");

  // 4. Create Sample Job Seeker
  const seeker1 = await prisma.user.create({
    data: {
      name: "John Seeker",
      email: "seeker@example.com",
      password: hashedPassword,
      role: Role.JOB_SEEKER,
      jobSeekerProfile: {
        create: {
          bio: "Passionate software engineer with 5 years of experience in React and Node.js.",
          location: "Austin, TX",
          phone: "+1 555-9876",
          skills: ["TypeScript", "Next.js", "Prisma", "Tailwind CSS"],
          experience: [
            {
              company: "Tech Solutions",
              position: "Frontend Dev",
              startDate: "2020-01-01",
              current: true,
            },
          ],
          education: [
            {
              institution: "University of Texas",
              degree: "CS",
              field: "Engineering",
              graduationYear: "2019",
            },
          ],
        },
      },
    },
    include: { jobSeekerProfile: true },
  });
  console.log("👤 Created job seeker: seeker@example.com");

  // 5. Create Sample Job Listings
  if (employer1.employerProfile) {
    const job1 = await prisma.jobListing.create({
      data: {
        employerId: employer1.employerProfile.id,
        title: "Senior Full Stack Engineer",
        description: "Join our core team to build the future of next-gen gadgets.",
        jobType: JobType.FULL_TIME,
        location: "Remote / San Francisco",
        salaryMin: 120000,
        salaryMax: 180000,
        qualifications: ["Mastery of React", "Experience with Prisma", "5+ years in Node.js"],
        responsibilities: ["Architect new features", "Mentor junior devs", "Optimize for speed"],
      },
    });

    const job2 = await prisma.jobListing.create({
      data: {
        employerId: employer1.employerProfile.id,
        title: "Frontend Intern",
        description: "Perfect for students looking to dive into modern React ecosystems.",
        jobType: JobType.PART_TIME,
        location: "Austin, TX",
        salaryMin: 3000,
        salaryMax: 5000,
        qualifications: ["Basic HTML/CSS", "Curious mind"],
        responsibilities: ["Learn our stack", "Help with small bugs"],
      },
    });
    console.log("📝 Created 2 job listings.");

    // 6. Create a Sample Application
    if (seeker1.jobSeekerProfile) {
      await prisma.application.create({
        data: {
          jobListingId: job1.id,
          jobSeekerId: seeker1.jobSeekerProfile.id,
          coverLetter: "I've been a huge fan of Acme Corp since my first pair of rocket boots. I'd love to contribute!",
          status: ApplicationStatus.APPLIED,
        },
      });
      console.log("📬 Created sample application.");
    }
  }

  console.log("✅ Seeding finished successfully!");
}

main()
  .catch((e) => {
    console.error("❌ Seeding failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
