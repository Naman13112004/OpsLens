/**
 * OpsLens Seed Script
 * Generates realistic demo data for development and testing.
 *
 * Run: npx prisma db seed
 */

import { PrismaClient, Role, ProjectStatus, Priority, TaskStatus } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function hash(password: string) {
  return bcrypt.hash(password, 12);
}

async function main() {
  console.log("🌱 Seeding OpsLens database...\n");

  // ─── Clean up ────────────────────────────────────────
  await prisma.activityLog.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();
  console.log("✓ Cleaned existing data");

  // ─── Users ────────────────────────────────────────────
  const adminPassword = await hash("Admin@123");
  const userPassword = await hash("User@1234");

  const admin1 = await prisma.user.create({
    data: {
      name: "Arjun Sharma",
      email: "admin@opslens.dev",
      password: adminPassword,
      role: Role.ADMIN,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=ArjunSharma",
      isActive: true,
    },
  });

  const admin2 = await prisma.user.create({
    data: {
      name: "Priya Mehta",
      email: "priya@opslens.dev",
      password: adminPassword,
      role: Role.ADMIN,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=PriyaMehta",
      isActive: true,
    },
  });

  const user1 = await prisma.user.create({
    data: {
      name: "Rahul Gupta",
      email: "rahul@opslens.dev",
      password: userPassword,
      role: Role.USER,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=RahulGupta",
      isActive: true,
    },
  });

  const user2 = await prisma.user.create({
    data: {
      name: "Sneha Patel",
      email: "sneha@opslens.dev",
      password: userPassword,
      role: Role.USER,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=SnehaPatel",
      isActive: true,
    },
  });

  const user3 = await prisma.user.create({
    data: {
      name: "Vikram Nair",
      email: "vikram@opslens.dev",
      password: userPassword,
      role: Role.USER,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=VikramNair",
      isActive: true,
    },
  });

  const user4 = await prisma.user.create({
    data: {
      name: "Ananya Krishnan",
      email: "ananya@opslens.dev",
      password: userPassword,
      role: Role.USER,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=AnanyaKrishnan",
      isActive: true,
    },
  });

  const user5 = await prisma.user.create({
    data: {
      name: "Rohan Desai",
      email: "rohan@opslens.dev",
      password: userPassword,
      role: Role.USER,
      avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=RohanDesai",
      isActive: false, // Inactive user for demo
    },
  });

  console.log("✓ Created 7 users (2 admins, 5 users)");

  const allUsers = [admin1, admin2, user1, user2, user3, user4, user5];

  // ─── Projects ─────────────────────────────────────────
  const projects = await Promise.all([
    prisma.project.create({
      data: {
        name: "OpsLens Platform Redesign",
        description: "Complete overhaul of the internal ops dashboard with modern UI/UX, dark mode, and mobile responsiveness.",
        status: ProjectStatus.ACTIVE,
        priority: Priority.URGENT,
        ownerId: admin1.id,
        dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "Customer Portal v2.0",
        description: "Self-service portal for enterprise customers to manage accounts, invoices, and support tickets.",
        status: ProjectStatus.ACTIVE,
        priority: Priority.HIGH,
        ownerId: admin2.id,
        dueDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "Data Pipeline Migration",
        description: "Migrate legacy ETL pipelines to Apache Kafka with real-time streaming capabilities.",
        status: ProjectStatus.ON_HOLD,
        priority: Priority.MEDIUM,
        ownerId: admin1.id,
        dueDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "Mobile App — iOS & Android",
        description: "Native mobile application for field team with offline sync and push notifications.",
        status: ProjectStatus.ACTIVE,
        priority: Priority.HIGH,
        ownerId: admin2.id,
        dueDate: new Date(Date.now() + 120 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "Security Compliance Audit",
        description: "Annual SOC 2 Type II compliance audit and remediation of identified vulnerabilities.",
        status: ProjectStatus.COMPLETED,
        priority: Priority.URGENT,
        ownerId: admin1.id,
        dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "HR Onboarding Automation",
        description: "Automate the new hire onboarding workflow from offer acceptance to day-one setup.",
        status: ProjectStatus.ACTIVE,
        priority: Priority.MEDIUM,
        ownerId: admin2.id,
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "Analytics Intelligence Suite",
        description: "Business intelligence dashboards using Tableau and custom ML models for churn prediction.",
        status: ProjectStatus.ARCHIVED,
        priority: Priority.LOW,
        ownerId: admin1.id,
        dueDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
      },
    }),
    prisma.project.create({
      data: {
        name: "API Gateway Consolidation",
        description: "Replace 12 disparate API integrations with a unified gateway using Kong and OAuth 2.0.",
        status: ProjectStatus.ACTIVE,
        priority: Priority.HIGH,
        ownerId: admin2.id,
        dueDate: new Date(Date.now() + 75 * 24 * 60 * 60 * 1000),
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000),
      },
    }),
  ]);

  console.log(`✓ Created ${projects.length} projects`);

  // ─── Tasks ────────────────────────────────────────────
  const taskData = [
    // Project 0 — OpsLens Platform Redesign
    { title: "Design system token audit", description: "Review existing color tokens and create new design system aligned with brand guidelines.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 0, assigneeIdx: 1, daysAgo: 18 },
    { title: "Implement dark mode CSS variables", description: "Set up CSS custom properties for dark/light theme switching using next-themes.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 0, assigneeIdx: 2, daysAgo: 15 },
    { title: "Build responsive sidebar component", description: "Collapsible sidebar for desktop with drawer behavior on mobile breakpoints.", status: TaskStatus.IN_REVIEW, priority: Priority.URGENT, projectIdx: 0, assigneeIdx: 3, daysAgo: 10 },
    { title: "Dashboard KPI cards", description: "Create reusable KPI card components with sparklines and trend indicators.", status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, projectIdx: 0, assigneeIdx: 2, daysAgo: 7 },
    { title: "Analytics charts (Recharts)", description: "Implement line, pie, and bar charts for the analytics dashboard.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 0, assigneeIdx: 4, daysAgo: 3 },
    { title: "Mobile navigation drawer", description: "Bottom sheet / drawer navigation for mobile screens.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 0, assigneeIdx: 3, daysAgo: 2 },

    // Project 1 — Customer Portal v2.0
    { title: "Customer auth flow with SSO", description: "Implement SAML 2.0 SSO for enterprise customers using Okta integration.", status: TaskStatus.IN_PROGRESS, priority: Priority.URGENT, projectIdx: 1, assigneeIdx: 5, daysAgo: 12 },
    { title: "Invoice download module", description: "PDF generation for invoices using Puppeteer with branded templates.", status: TaskStatus.TODO, priority: Priority.HIGH, projectIdx: 1, assigneeIdx: 3, daysAgo: 8 },
    { title: "Support ticket system", description: "Ticket creation, assignment, and status tracking with email notifications.", status: TaskStatus.IN_REVIEW, priority: Priority.HIGH, projectIdx: 1, assigneeIdx: 2, daysAgo: 5 },
    { title: "Customer onboarding wizard", description: "Multi-step onboarding flow with progress persistence.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 1, assigneeIdx: 4, daysAgo: 2 },

    // Project 2 — Data Pipeline Migration
    { title: "Kafka cluster provisioning", description: "Set up 3-broker Kafka cluster on AWS MSK with proper replication factors.", status: TaskStatus.DONE, priority: Priority.URGENT, projectIdx: 2, assigneeIdx: 5, daysAgo: 25 },
    { title: "Schema registry setup", description: "Configure Confluent Schema Registry with Avro schemas.", status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, projectIdx: 2, assigneeIdx: 4, daysAgo: 20 },
    { title: "Legacy ETL cutover plan", description: "Document and test migration strategy for 8 existing ETL jobs.", status: TaskStatus.TODO, priority: Priority.HIGH, projectIdx: 2, assigneeIdx: 3, daysAgo: 10 },

    // Project 3 — Mobile App
    { title: "Offline data sync architecture", description: "Design and implement SQLite offline storage with conflict resolution strategy.", status: TaskStatus.IN_PROGRESS, priority: Priority.URGENT, projectIdx: 3, assigneeIdx: 2, daysAgo: 9 },
    { title: "Push notification service", description: "Firebase Cloud Messaging integration for iOS and Android.", status: TaskStatus.TODO, priority: Priority.HIGH, projectIdx: 3, assigneeIdx: 5, daysAgo: 6 },
    { title: "Field inspection workflow", description: "Photo capture, annotation, and form submission for field inspections.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 3, assigneeIdx: 4, daysAgo: 4 },
    { title: "App Store submission", description: "Prepare metadata, screenshots, and submit to Apple App Store and Google Play.", status: TaskStatus.TODO, priority: Priority.LOW, projectIdx: 3, assigneeIdx: 3, daysAgo: 1 },

    // Project 4 — Security Compliance Audit (COMPLETED project)
    { title: "OWASP Top 10 assessment", description: "Complete penetration test against OWASP Top 10 vulnerabilities.", status: TaskStatus.DONE, priority: Priority.URGENT, projectIdx: 4, assigneeIdx: 1, daysAgo: 50 },
    { title: "Access control review", description: "Audit all IAM roles and remove excessive permissions.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 4, assigneeIdx: 5, daysAgo: 40 },
    { title: "Encryption at rest validation", description: "Verify all databases and S3 buckets have encryption enabled.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 4, assigneeIdx: 2, daysAgo: 30 },
    { title: "Audit log implementation", description: "Implement comprehensive audit logging for all sensitive operations.", status: TaskStatus.DONE, priority: Priority.MEDIUM, projectIdx: 4, assigneeIdx: 4, daysAgo: 20 },

    // Project 5 — HR Onboarding
    { title: "Onboarding checklist builder", description: "Admin tool to create and manage role-specific onboarding checklists.", status: TaskStatus.IN_PROGRESS, priority: Priority.HIGH, projectIdx: 5, assigneeIdx: 3, daysAgo: 4 },
    { title: "IT provisioning automation", description: "Auto-create Slack, Jira, and GSuite accounts on hire start date.", status: TaskStatus.TODO, priority: Priority.HIGH, projectIdx: 5, assigneeIdx: 5, daysAgo: 3 },
    { title: "E-signature integration", description: "DocuSign integration for offer letters and NDAs.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 5, assigneeIdx: 4, daysAgo: 2 },

    // Project 6 — Analytics (ARCHIVED)
    { title: "Tableau license audit", description: "Review unused Tableau licenses and optimize costs.", status: TaskStatus.DONE, priority: Priority.LOW, projectIdx: 6, assigneeIdx: 2, daysAgo: 85 },
    { title: "Churn prediction model v1", description: "Train and deploy logistic regression model for customer churn prediction.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 6, assigneeIdx: 5, daysAgo: 70 },
    { title: "Executive dashboard mockups", description: "Figma designs for C-suite reporting dashboard.", status: TaskStatus.CANCELLED, priority: Priority.MEDIUM, projectIdx: 6, assigneeIdx: 3, daysAgo: 60 },

    // Project 7 — API Gateway
    { title: "Kong gateway installation", description: "Deploy Kong Gateway on Kubernetes with Helm charts.", status: TaskStatus.DONE, priority: Priority.HIGH, projectIdx: 7, assigneeIdx: 4, daysAgo: 7 },
    { title: "OAuth 2.0 plugin configuration", description: "Configure OAuth 2.0 authentication plugin for all API consumers.", status: TaskStatus.IN_REVIEW, priority: Priority.HIGH, projectIdx: 7, assigneeIdx: 2, daysAgo: 5 },
    { title: "Rate limiting policies", description: "Implement tiered rate limiting based on subscription plan.", status: TaskStatus.IN_PROGRESS, priority: Priority.MEDIUM, projectIdx: 7, assigneeIdx: 5, daysAgo: 3 },
    { title: "API documentation portal", description: "Set up developer portal with auto-generated OpenAPI docs.", status: TaskStatus.TODO, priority: Priority.LOW, projectIdx: 7, assigneeIdx: 3, daysAgo: 1 },
    { title: "Legacy API deprecation notices", description: "Notify consumers of deprecated endpoints with 90-day sunset.", status: TaskStatus.TODO, priority: Priority.MEDIUM, projectIdx: 7, assigneeIdx: 4, daysAgo: 1 },
    { title: "Load testing & benchmarks", description: "Performance benchmarks using k6 comparing old vs new gateway.", status: TaskStatus.TODO, priority: Priority.LOW, projectIdx: 7, assigneeIdx: 2, daysAgo: 0 },
  ];

  const tasks = await Promise.all(
    taskData.map((t) =>
      prisma.task.create({
        data: {
          title: t.title,
          description: t.description,
          status: t.status,
          priority: t.priority,
          projectId: projects[t.projectIdx].id,
          assigneeId: allUsers[t.assigneeIdx].id,
          createdAt: new Date(Date.now() - t.daysAgo * 24 * 60 * 60 * 1000),
          dueDate:
            t.status !== TaskStatus.DONE && t.status !== TaskStatus.CANCELLED
              ? new Date(Date.now() + Math.floor(Math.random() * 30 + 5) * 24 * 60 * 60 * 1000)
              : null,
        },
      })
    )
  );

  console.log(`✓ Created ${tasks.length} tasks`);

  // ─── Activity Logs ─────────────────────────────────────
  const activityEntries = [
    { action: "created_project", entityType: "project", entityId: projects[0].id, entityName: projects[0].name, userId: admin1.id, daysAgo: 20 },
    { action: "created_project", entityType: "project", entityId: projects[1].id, entityName: projects[1].name, userId: admin2.id, daysAgo: 15 },
    { action: "completed_task", entityType: "task", entityId: tasks[0].id, entityName: tasks[0].title, userId: user2.id, daysAgo: 14 },
    { action: "created_project", entityType: "project", entityId: projects[2].id, entityName: projects[2].name, userId: admin1.id, daysAgo: 30 },
    { action: "completed_task", entityType: "task", entityId: tasks[1].id, entityName: tasks[1].title, userId: user1.id, daysAgo: 12 },
    { action: "updated_project", entityType: "project", entityId: projects[2].id, entityName: projects[2].name, userId: admin1.id, daysAgo: 10 },
    { action: "created_task", entityType: "task", entityId: tasks[3].id, entityName: tasks[3].title, userId: admin1.id, daysAgo: 7 },
    { action: "assigned_task", entityType: "task", entityId: tasks[2].id, entityName: tasks[2].title, userId: admin2.id, daysAgo: 6 },
    { action: "status_changed", entityType: "task", entityId: tasks[8].id, entityName: tasks[8].title, userId: user1.id, daysAgo: 5 },
    { action: "completed_project", entityType: "project", entityId: projects[4].id, entityName: projects[4].name, userId: admin1.id, daysAgo: 5 },
    { action: "created_project", entityType: "project", entityId: projects[7].id, entityName: projects[7].name, userId: admin2.id, daysAgo: 8 },
    { action: "completed_task", entityType: "task", entityId: tasks[27].id, entityName: tasks[27].title, userId: user3.id, daysAgo: 3 },
    { action: "created_task", entityType: "task", entityId: tasks[21].id, entityName: tasks[21].title, userId: admin2.id, daysAgo: 4 },
    { action: "status_changed", entityType: "task", entityId: tasks[28].id, entityName: tasks[28].title, userId: user2.id, daysAgo: 2 },
    { action: "created_project", entityType: "project", entityId: projects[3].id, entityName: projects[3].name, userId: admin2.id, daysAgo: 10 },
    { action: "updated_task", entityType: "task", entityId: tasks[4].id, entityName: tasks[4].title, userId: user4.id, daysAgo: 1 },
  ];

  await Promise.all(
    activityEntries.map((entry) =>
      prisma.activityLog.create({
        data: {
          action: entry.action,
          entityType: entry.entityType,
          entityId: entry.entityId,
          entityName: entry.entityName,
          userId: entry.userId,
          createdAt: new Date(Date.now() - entry.daysAgo * 24 * 60 * 60 * 1000),
        },
      })
    )
  );

  console.log(`✓ Created ${activityEntries.length} activity log entries`);

  console.log("\n✅ Seeding complete!\n");
  console.log("Demo credentials:");
  console.log("  Admin: admin@opslens.dev  / Admin@123");
  console.log("  Admin: priya@opslens.dev  / Admin@123");
  console.log("  User:  rahul@opslens.dev  / User@1234");
  console.log("  User:  sneha@opslens.dev  / User@1234");
  console.log("  User:  vikram@opslens.dev / User@1234");
  console.log("  User:  ananya@opslens.dev / User@1234");
}

main()
  .catch((e) => {
    console.error("❌ Seed failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
