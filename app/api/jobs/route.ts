import { db } from "@/lib/db";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { jobListingSchema } from "@/lib/validations";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any).role !== "EMPLOYER") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const validatedData = jobListingSchema.parse(body);

    const employer = await db.employerProfile.findUnique({
      where: { userId: (session.user as any).id },
    });

    if (!employer) {
      return NextResponse.json({ message: "Employer profile not found" }, { status: 404 });
    }

    const job = await db.jobListing.create({
      data: {
        ...validatedData,
        deadline: validatedData.deadline ? new Date(validatedData.deadline) : null,
        employerId: employer.id,
      } as any,
    });

    return NextResponse.json(job, { status: 201 });
  } catch (error: any) {
    if (error.name === "ZodError") {
      return NextResponse.json(
        { message: "Invalid input data", errors: error.errors },
        { status: 400 }
      );
    }
    console.error("Job creation error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const ownJobs = searchParams.get("ownJobs") === "true";
    const session = await getServerSession(authOptions);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = Math.min(parseInt(searchParams.get("limit") || "10"), 50);
    const skip = (page - 1) * limit;

    // If requesting own jobs, must be an employer
    if (ownJobs) {
      if (!session || (session.user as any).role !== "EMPLOYER") {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
      }

      const employer = await db.employerProfile.findUnique({
        where: { userId: (session.user as any).id },
      });

      if (!employer) return NextResponse.json({ data: [], pagination: { page, limit, total: 0, totalPages: 0 } });

      const status = searchParams.get("status");
      const where: any = { employerId: employer.id };
      
      if (status === "active") where.isActive = true;
      if (status === "closed") where.isActive = false;

      const [total, jobs] = await Promise.all([
        db.jobListing.count({ where }),
        db.jobListing.findMany({
          where,
          include: {
            _count: {
              select: { applications: true },
            },
          },
          orderBy: { postedAt: "desc" },
          skip,
          take: limit,
        })
      ]);

      return NextResponse.json({
        data: jobs,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit)
        }
      });
    }

    // Public search
    const keyword = searchParams.get("keyword") || searchParams.get("q") || "";
    const types = searchParams.getAll("type");
    const location = searchParams.get("location") || "";
    const salaryMin = searchParams.get("salaryMin") ? parseFloat(searchParams.get("salaryMin")!) : null;
    const salaryMax = searchParams.get("salaryMax") ? parseFloat(searchParams.get("salaryMax")!) : null;

    const where: any = {
      isActive: true,
      OR: keyword ? [
        { title: { contains: keyword, mode: "insensitive" } },
        { description: { contains: keyword, mode: "insensitive" } },
      ] : undefined,
      jobType: types.length > 0 ? { in: types } : undefined,
      location: location ? { contains: location, mode: "insensitive" } : undefined,
    };

    // Add salary filtering logic
    if (salaryMin !== null || salaryMax !== null) {
      where.AND = [];
      if (salaryMin !== null) {
        where.AND.push({
          OR: [
            { salaryMax: { gte: salaryMin } },
            { salaryMax: null }
          ]
        });
      }
      if (salaryMax !== null) {
        where.AND.push({
          OR: [
            { salaryMin: { lte: salaryMax } },
            { salaryMin: null }
          ]
        });
      }
    }

    const sort = searchParams.get("sort") || "recent";
    let orderBy: any = { postedAt: "desc" };

    if (sort === "salary_desc") {
      orderBy = { salaryMax: "desc" };
    } else if (sort === "salary_asc") {
      orderBy = { salaryMin: "asc" };
    }

    const [total, jobs] = await Promise.all([
      db.jobListing.count({ where }),
      db.jobListing.findMany({
        where,
        include: {
          employer: true,
          applications: session?.user && (session.user as any).role === "JOB_SEEKER" ? {
            where: {
              jobSeeker: {
                userId: (session.user as any).id
              }
            },
            select: {
              id: true,
              status: true
            }
          } : false
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      data: jobs,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error("Job fetching error:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
