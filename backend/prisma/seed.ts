import { PrismaClient, Role, OrderStatus, PaymentMethod, PaymentStatus } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding Bookstore E-Commerce Platform Data...');

  // 1. Clean existing records to avoid duplicates in development
  await prisma.review.deleteMany();
  await prisma.giftPointTransaction.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.address.deleteMany();
  await prisma.book.deleteMany();
  await prisma.category.deleteMany();
  await prisma.publisher.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Cleaned existing tables.');

  // 2. Create Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: 'Technology & AI',
        slug: 'technology-ai',
        description: 'Software engineering, AI, cloud computing, and system architecture',
        icon: 'cpu',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Fiction & Literature',
        slug: 'fiction-literature',
        description: 'Compelling novels, classics, sci-fi thrillers, and literary fiction',
        icon: 'book-open',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Business & Leadership',
        slug: 'business-leadership',
        description: 'Entrepreneurship, strategy, management, and personal finance',
        icon: 'trending-up',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Self-Help & Mindset',
        slug: 'self-help-mindset',
        description: 'Habits, productivity, psychology, and personal transformation',
        icon: 'sparkles',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Science & Cosmos',
        slug: 'science-cosmos',
        description: 'Physics, biology, astronomy, and discoveries shaping our world',
        icon: 'atom',
      },
    }),
    prisma.category.create({
      data: {
        name: 'Design & UX',
        slug: 'design-ux',
        description: 'User experience, typography, interface design, and creative mastery',
        icon: 'palette',
      },
    }),
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.id]));
  console.log('✅ Created 6 categories.');

  // 3. Create Publishers (Brands)
  const publishers = await Promise.all([
    prisma.publisher.create({
      data: {
        name: "O'Reilly Media",
        slug: 'oreilly-media',
        description: 'Leading technical publisher renowned for iconic animal covers and deep tech expertise.',
        logoUrl: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?w=120&auto=format&fit=crop&q=80',
        website: 'https://www.oreilly.com',
      },
    }),
    prisma.publisher.create({
      data: {
        name: 'Penguin Random House',
        slug: 'penguin-random-house',
        description: 'World’s largest trade book publisher of literature, bestsellers, and nonfiction.',
        logoUrl: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=120&auto=format&fit=crop&q=80',
        website: 'https://www.penguinrandomhouse.com',
      },
    }),
    prisma.publisher.create({
      data: {
        name: 'HarperCollins',
        slug: 'harpercollins',
        description: 'Global publisher of broad-interest fiction, business classics, and memoirs.',
        logoUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=120&auto=format&fit=crop&q=80',
        website: 'https://www.harpercollins.com',
      },
    }),
    prisma.publisher.create({
      data: {
        name: 'MIT Press',
        slug: 'mit-press',
        description: 'Academic and pioneering press for technology, science, and design.',
        logoUrl: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=120&auto=format&fit=crop&q=80',
        website: 'https://mitpress.mit.edu',
      },
    }),
    prisma.publisher.create({
      data: {
        name: 'Manning Publications',
        slug: 'manning-publications',
        description: 'Practical books and video courses for computer programmers and IT professionals.',
        logoUrl: 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=120&auto=format&fit=crop&q=80',
        website: 'https://www.manning.com',
      },
    }),
    prisma.publisher.create({
      data: {
        name: 'Simon & Schuster',
        slug: 'simon-and-schuster',
        description: 'Global commercial powerhouse publishing award-winning fiction and nonfiction.',
        logoUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=120&auto=format&fit=crop&q=80',
        website: 'https://www.simonandschuster.com',
      },
    }),
  ]);

  const pubMap = Object.fromEntries(publishers.map((p) => [p.slug, p.id]));
  console.log('✅ Created 6 publisher brands.');

  // 4. Create Books (rich catalogue)
  const booksData = [
    {
      title: 'Designing Data-Intensive Applications',
      subtitle: 'The Big Ideas Behind Reliable, Scalable, and Maintainable Systems',
      author: 'Martin Kleppmann',
      isbn: '978-1449373320',
      description: 'Data is at the center of many challenges in system design today. Difficult issues need to be figured out, such as scalability, consistency, reliability, efficiency, and maintainability. In this fast-paced guide, Martin Kleppmann helps you navigate this diverse landscape by examining the pros and cons of various technologies for processing and storing data.',
      coverImage: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80',
      price: 44.99,
      originalPrice: 54.99,
      rating: 4.9,
      reviewCount: 1420,
      stockQuantity: 45,
      pages: 616,
      publishedYear: 2017,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['technology-ai'],
      publisherId: pubMap['oreilly-media'],
    },
    {
      title: 'Clean Code',
      subtitle: 'A Handbook of Agile Software Craftsmanship',
      author: 'Robert C. Martin',
      isbn: '978-0132350884',
      description: 'Even bad code can function. But if code isn’t clean, it can bring a development organization to its knees. Every year, countless hours and significant resources are lost because of poorly written code. But it doesn’t have to be that way.',
      coverImage: 'https://images.unsplash.com/photo-1532012164546-f432f2e3777f?w=600&auto=format&fit=crop&q=80',
      price: 38.50,
      originalPrice: 48.00,
      rating: 4.8,
      reviewCount: 2310,
      stockQuantity: 60,
      pages: 464,
      publishedYear: 2008,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['technology-ai'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'Generative AI in Action',
      subtitle: 'Building real-world LLM and Agentic workflows',
      author: 'Amit Bahree',
      isbn: '978-1633438903',
      description: 'A masterclass on harnessing large language models, RAG architectures, prompt engineering, and autonomous agents to create resilient, production-ready enterprise AI applications.',
      coverImage: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80',
      price: 49.99,
      originalPrice: 59.99,
      rating: 4.8,
      reviewCount: 312,
      stockQuantity: 30,
      pages: 380,
      publishedYear: 2024,
      format: 'Hardcover',
      deliveryDaysEstimate: 3,
      isFeatured: true,
      isBestseller: false,
      isTrending: true,
      categoryId: catMap['technology-ai'],
      publisherId: pubMap['manning-publications'],
    },
    {
      title: 'Deep Learning with Python (Second Edition)',
      subtitle: 'Hands-on neural networks and computer vision with Keras & PyTorch',
      author: 'François Chollet',
      isbn: '978-1617296864',
      description: 'Written by Keras creator François Chollet, this book introduces the field of deep learning using Python and the powerful Keras library. Clear explanations and practical code examples will build your understanding from the ground up.',
      coverImage: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=600&auto=format&fit=crop&q=80',
      price: 46.50,
      originalPrice: 55.00,
      rating: 4.9,
      reviewCount: 880,
      stockQuantity: 25,
      pages: 504,
      publishedYear: 2021,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: false,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['technology-ai'],
      publisherId: pubMap['manning-publications'],
    },
    {
      title: 'The Pragmatic Programmer',
      subtitle: 'Your Journey To Mastery, 20th Anniversary Edition',
      author: 'David Thomas & Andrew Hunt',
      isbn: '978-0135957059',
      description: 'The Pragmatic Programmer cuts through the increasing specialization and technicalities of modern software development to examine the core process—taking a requirement and producing working, maintainable code that delights its users.',
      coverImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=600&auto=format&fit=crop&q=80',
      price: 42.00,
      originalPrice: 49.99,
      rating: 4.9,
      reviewCount: 1950,
      stockQuantity: 40,
      pages: 352,
      publishedYear: 2019,
      format: 'Hardcover',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['technology-ai'],
      publisherId: pubMap['oreilly-media'],
    },
    {
      title: 'Atomic Habits',
      subtitle: 'An Easy & Proven Way to Build Good Habits & Break Bad Ones',
      author: 'James Clear',
      isbn: '978-0735211292',
      description: 'No matter your goals, Atomic Habits offers a proven framework for improving--every day. James Clear, one of the world\'s leading experts on habit formation, reveals practical strategies that will teach you exactly how to form good habits, break bad ones, and master the tiny behaviors that lead to remarkable results.',
      coverImage: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=600&auto=format&fit=crop&q=80',
      price: 18.99,
      originalPrice: 27.00,
      rating: 4.9,
      reviewCount: 5400,
      stockQuantity: 100,
      pages: 320,
      publishedYear: 2018,
      format: 'Hardcover',
      deliveryDaysEstimate: 1,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['self-help-mindset'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'Thinking, Fast and Slow',
      subtitle: 'The revolutionary work on human decision making',
      author: 'Daniel Kahneman',
      isbn: '978-0374533557',
      description: 'In the international bestseller, Daniel Kahneman, the renowned psychologist and winner of the Nobel Prize in Economics, takes us on a groundbreaking tour of the mind and explains the two systems that drive the way we think.',
      coverImage: 'https://images.unsplash.com/photo-1506880018603-83d5b814b5a6?w=600&auto=format&fit=crop&q=80',
      price: 16.49,
      originalPrice: 22.00,
      rating: 4.7,
      reviewCount: 3200,
      stockQuantity: 55,
      pages: 512,
      publishedYear: 2011,
      format: 'Paperback',
      deliveryDaysEstimate: 3,
      isFeatured: false,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['self-help-mindset'],
      publisherId: pubMap['harpercollins'],
    },
    {
      title: 'Zero to One',
      subtitle: 'Notes on Startups, or How to Build the Future',
      author: 'Peter Thiel with Blake Masters',
      isbn: '978-0804139298',
      description: 'If you want to build a better future, you must believe in secrets. The great secret of our time is that there are still uncharted frontiers to explore and new inventions to create. In Zero to One, legendary entrepreneur and investor Peter Thiel shows how we can find singular ways to create those new things.',
      coverImage: 'https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=600&auto=format&fit=crop&q=80',
      price: 19.99,
      originalPrice: 26.00,
      rating: 4.6,
      reviewCount: 1890,
      stockQuantity: 35,
      pages: 224,
      publishedYear: 2014,
      format: 'Hardcover',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['business-leadership'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'Good to Great',
      subtitle: 'Why Some Companies Make the Leap... and Others Don\'t',
      author: 'Jim Collins',
      isbn: '978-0066620992',
      description: 'Can a good company become a great company and, if so, how? Over five years, the research team identified companies that made the leap to remarkable results and sustained those results for at least fifteen years.',
      coverImage: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=600&auto=format&fit=crop&q=80',
      price: 23.50,
      originalPrice: 30.00,
      rating: 4.7,
      reviewCount: 1420,
      stockQuantity: 40,
      pages: 320,
      publishedYear: 2001,
      format: 'Hardcover',
      deliveryDaysEstimate: 3,
      isFeatured: false,
      isBestseller: false,
      isTrending: false,
      categoryId: catMap['business-leadership'],
      publisherId: pubMap['harpercollins'],
    },
    {
      title: 'The Midnight Library',
      subtitle: 'A Novel of Infinite Possibilities and Second Chances',
      author: 'Matt Haig',
      isbn: '978-0525559474',
      description: 'Between life and death there is a library, and within that library, the shelves go on forever. Every book provides a chance to try another life you could have lived. To see how things would be if you had made other choices... Would you have done anything different, if you had the chance to undo your regrets?',
      coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=600&auto=format&fit=crop&q=80',
      price: 15.99,
      originalPrice: 24.00,
      rating: 4.6,
      reviewCount: 4120,
      stockQuantity: 80,
      pages: 304,
      publishedYear: 2020,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['fiction-literature'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'Dune',
      subtitle: 'The Epic Masterpiece of Sci-Fi',
      author: 'Frank Herbert',
      isbn: '978-0441013593',
      description: 'Set on the desert planet Arrakis, Dune is the story of the boy Paul Atreides, heir to a noble family tasked with ruling an inhospitable world where the only thing of value is the "spice" melange, a drug capable of extending life and enhancing consciousness.',
      coverImage: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=600&auto=format&fit=crop&q=80',
      price: 14.50,
      originalPrice: 19.99,
      rating: 4.8,
      reviewCount: 3890,
      stockQuantity: 70,
      pages: 688,
      publishedYear: 1965,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: false,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['fiction-literature'],
      publisherId: pubMap['simon-and-schuster'],
    },
    {
      title: 'Project Hail Mary',
      subtitle: 'From the author of The Martian',
      author: 'Andy Weir',
      isbn: '978-0593135204',
      description: 'Ryland Grace is the sole survivor on a desperate, last-chance mission—and if he fails, humanity and the earth itself are doomed. Except right now, he doesn\'t know that. He can\'t even remember his own name, let alone the nature of his assignment or how to complete it.',
      coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
      price: 17.99,
      originalPrice: 28.00,
      rating: 4.9,
      reviewCount: 2900,
      stockQuantity: 65,
      pages: 496,
      publishedYear: 2021,
      format: 'Hardcover',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['fiction-literature'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'Cosmos',
      subtitle: 'A Personal Voyage Through Space and Time',
      author: 'Carl Sagan',
      isbn: '978-0345539434',
      description: 'Cosmos is one of the bestselling science books of all time. In clear-eyed prose, Sagan reveals a jewel-like blue world inhabited by a life form that is just beginning to discover its own identity and to venture into the vast ocean of space.',
      coverImage: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=600&auto=format&fit=crop&q=80',
      price: 21.00,
      originalPrice: 28.00,
      rating: 4.9,
      reviewCount: 1650,
      stockQuantity: 30,
      pages: 384,
      publishedYear: 1980,
      format: 'Paperback',
      deliveryDaysEstimate: 3,
      isFeatured: false,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['science-cosmos'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'A Brief History of Time',
      subtitle: 'From the Big Bang to Black Holes',
      author: 'Stephen Hawking',
      isbn: '978-0553380163',
      description: 'A landmark volume in science writing by one of the great minds of our time, Stephen Hawking explores profound questions about the universe: How did it begin? Will it end? What is the nature of time itself?',
      coverImage: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=600&auto=format&fit=crop&q=80',
      price: 16.99,
      originalPrice: 22.00,
      rating: 4.8,
      reviewCount: 2100,
      stockQuantity: 45,
      pages: 220,
      publishedYear: 1988,
      format: 'Paperback',
      deliveryDaysEstimate: 2,
      isFeatured: true,
      isBestseller: true,
      isTrending: false,
      categoryId: catMap['science-cosmos'],
      publisherId: pubMap['penguin-random-house'],
    },
    {
      title: 'The Design of Everyday Things',
      subtitle: 'Revised and Expanded Edition',
      author: 'Don Norman',
      isbn: '978-0465050659',
      description: 'Even the smartest among us can feel inept when trying to figure out which light switch or oven burner to turn on, or whether to push, pull, or slide a door. The fault lies in product design that ignores the needs of users and principles of cognitive psychology.',
      coverImage: 'https://images.unsplash.com/photo-1507842229451-7f01be7a50d2?w=600&auto=format&fit=crop&q=80',
      price: 22.50,
      originalPrice: 29.99,
      rating: 4.7,
      reviewCount: 1780,
      stockQuantity: 35,
      pages: 368,
      publishedYear: 2013,
      format: 'Paperback',
      deliveryDaysEstimate: 3,
      isFeatured: true,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['design-ux'],
      publisherId: pubMap['mit-press'],
    },
    {
      title: 'Refactoring UI',
      subtitle: 'Make your ideas look awesome, without relying on a designer',
      author: 'Adam Wathan & Steve Schoger',
      isbn: '978-0999999991',
      description: 'Learn how to design beautiful user interfaces yourself using specific tactics explained from a developer\'s perspective. Packed with actionable advice and hundreds of visual examples.',
      coverImage: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?w=600&auto=format&fit=crop&q=80',
      price: 39.00,
      originalPrice: 49.00,
      rating: 4.9,
      reviewCount: 920,
      stockQuantity: 50,
      pages: 250,
      publishedYear: 2018,
      format: 'Hardcover',
      deliveryDaysEstimate: 2,
      isFeatured: false,
      isBestseller: true,
      isTrending: true,
      categoryId: catMap['design-ux'],
      publisherId: pubMap['oreilly-media'],
    },
  ];

  const createdBooks = [];
  for (const b of booksData) {
    const book = await prisma.book.create({ data: b });
    createdBooks.push(book);
  }
  console.log(`✅ Created ${createdBooks.length} books across 6 categories.`);

  // 5. Create Demo Users
  const customerPasswordHash = await bcrypt.hash('Password@123', 10);
  const adminPasswordHash = await bcrypt.hash('Admin@123', 10);

  const customer = await prisma.user.create({
    data: {
      name: 'Alex Johnson',
      email: 'customer@bookstore.com',
      passwordHash: customerPasswordHash,
      phone: '+1 (555) 019-2834',
      role: Role.CUSTOMER,
      giftPoints: 250, // 250 Points = $25.00 discount ready to test
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    },
  });

  const admin = await prisma.user.create({
    data: {
      name: 'Bookstore Administrator',
      email: 'admin@bookstore.com',
      passwordHash: adminPasswordHash,
      phone: '+1 (555) 010-0000',
      role: Role.ADMIN,
      giftPoints: 500,
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    },
  });

  console.log('✅ Created Demo Users (Customer and Admin).');

  // 6. Create Customer Addresses
  const address1 = await prisma.address.create({
    data: {
      userId: customer.id,
      fullName: 'Alex Johnson',
      phone: '+1 (555) 019-2834',
      street: '742 Evergreen Terrace, Apt 4B',
      city: 'Springfield',
      state: 'Oregon',
      zipCode: '97477',
      country: 'United States',
      isDefault: true,
      addressType: 'Home',
    },
  });

  const address2 = await prisma.address.create({
    data: {
      userId: customer.id,
      fullName: 'Alex Johnson (Office)',
      phone: '+1 (555) 019-2834',
      street: '100 Tech Innovation Way, Floor 6',
      city: 'Seattle',
      state: 'Washington',
      zipCode: '98101',
      country: 'United States',
      isDefault: false,
      addressType: 'Office',
    },
  });

  console.log('✅ Created 2 Saved Addresses.');

  // 7. Initial Gift Points Welcome Transaction
  await prisma.giftPointTransaction.create({
    data: {
      userId: customer.id,
      points: 250,
      type: 'WELCOME_BONUS',
      description: 'Welcome Gift Points on joining Bookstore!',
    },
  });

  // 8. Create Sample Past Orders to demonstrate:
  // - "Buy It Again" feature
  // - "Recommends items based on Order History"
  // - "Cancel Order Within 48 hrs" (Order 1: placed 4 hours ago, eligible to cancel; Order 2: placed 10 days ago, past cancellation)

  const now = new Date();
  const fourHoursAgo = new Date(now.getTime() - 4 * 60 * 60 * 1000);
  const tenDaysAgo = new Date(now.getTime() - 10 * 24 * 60 * 60 * 1000);

  // Order 1: Recent (Eligible for 48-hr cancellation test)
  const order1 = await prisma.order.create({
    data: {
      orderNumber: 'BK-2026-9810',
      userId: customer.id,
      addressId: address1.id,
      shippingAddressText: `${address1.fullName}, ${address1.street}, ${address1.city}, ${address1.state} ${address1.zipCode}`,
      subtotal: 63.98,
      tax: 5.12,
      shippingFee: 0.00,
      pointsRedeemed: 50,
      pointsDiscountAmount: 5.00,
      totalAmount: 64.10,
      paymentMethod: PaymentMethod.CREDIT_CARD,
      paymentStatus: PaymentStatus.COMPLETED,
      orderStatus: OrderStatus.PLACED,
      orderDate: fourHoursAgo,
      estimatedDeliveryDate: new Date(fourHoursAgo.getTime() + 2 * 24 * 60 * 60 * 1000),
      canCancelUntil: new Date(fourHoursAgo.getTime() + 48 * 60 * 60 * 1000), // 44 hours left!
      isCancelled: false,
      items: {
        create: [
          {
            bookId: createdBooks[0].id, // Designing Data-Intensive Applications
            bookTitle: createdBooks[0].title,
            bookAuthor: createdBooks[0].author,
            bookCoverImage: createdBooks[0].coverImage,
            unitPrice: createdBooks[0].price,
            quantity: 1,
            totalPrice: createdBooks[0].price,
          },
          {
            bookId: createdBooks[5].id, // Atomic Habits
            bookTitle: createdBooks[5].title,
            bookAuthor: createdBooks[5].author,
            bookCoverImage: createdBooks[5].coverImage,
            unitPrice: createdBooks[5].price,
            quantity: 1,
            totalPrice: createdBooks[5].price,
          },
        ],
      },
    },
  });

  // Order 2: Delivered (Past 48 hrs, ready for "Buy It Again" demonstration)
  const order2 = await prisma.order.create({
    data: {
      orderNumber: 'BK-2026-8412',
      userId: customer.id,
      addressId: address2.id,
      shippingAddressText: `${address2.fullName}, ${address2.street}, ${address2.city}, ${address2.state} ${address2.zipCode}`,
      subtotal: 80.50,
      tax: 6.44,
      shippingFee: 0.00,
      pointsRedeemed: 0,
      pointsDiscountAmount: 0.00,
      totalAmount: 86.94,
      paymentMethod: PaymentMethod.UPI,
      paymentStatus: PaymentStatus.COMPLETED,
      orderStatus: OrderStatus.DELIVERED,
      orderDate: tenDaysAgo,
      estimatedDeliveryDate: new Date(tenDaysAgo.getTime() + 2 * 24 * 60 * 60 * 1000),
      actualDeliveryDate: new Date(tenDaysAgo.getTime() + 2 * 24 * 60 * 60 * 1000),
      canCancelUntil: new Date(tenDaysAgo.getTime() + 48 * 60 * 60 * 1000), // Expired cancellation window
      isCancelled: false,
      items: {
        create: [
          {
            bookId: createdBooks[1].id, // Clean Code
            bookTitle: createdBooks[1].title,
            bookAuthor: createdBooks[1].author,
            bookCoverImage: createdBooks[1].coverImage,
            unitPrice: createdBooks[1].price,
            quantity: 1,
            totalPrice: createdBooks[1].price,
          },
          {
            bookId: createdBooks[4].id, // The Pragmatic Programmer
            bookTitle: createdBooks[4].title,
            bookAuthor: createdBooks[4].author,
            bookCoverImage: createdBooks[4].coverImage,
            unitPrice: createdBooks[4].price,
            quantity: 1,
            totalPrice: createdBooks[4].price,
          },
        ],
      },
    },
  });

  console.log('✅ Created 2 Sample Orders with active & expired 48h cancellation rules.');

  // 9. Add sample items to customer Cart
  await prisma.cartItem.create({
    data: {
      userId: customer.id,
      bookId: createdBooks[2].id, // Generative AI in Action
      quantity: 1,
    },
  });

  // 10. Add sample reviews
  await prisma.review.create({
    data: {
      userId: customer.id,
      bookId: createdBooks[0].id,
      rating: 5,
      comment: 'An absolute masterpiece on distributed systems and data pipelines. Must-read for every engineer!',
    },
  });

  await prisma.review.create({
    data: {
      userId: customer.id,
      bookId: createdBooks[5].id,
      rating: 5,
      comment: 'Changed the way I organize my mornings and deep work habits. 10/10 recommendation.',
    },
  });

  console.log('🎉 Seeding successfully completed for Bookstore E-Commerce Platform!');
  console.log('----------------------------------------------------');
  console.log('Demo Login Credentials:');
  console.log('Customer: customer@bookstore.com / Password@123 (Points: 250)');
  console.log('Admin:    admin@bookstore.com    / Admin@123');
  console.log('----------------------------------------------------');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
