import { EmailTemplateData, createBrandedEmailHTML, EMAIL_STYLES } from './brevo';

export interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  htmlContent: string;
  textContent: string;
  category: 'welcome' | 'cart_abandonment' | 'affiliate' | 'course' | 'marketing' | 'transactional';
  tags: string[];
}

// Welcome Sequence Templates
export const welcomeSequence: EmailTemplate[] = [
  {
    id: 'welcome-1',
    name: 'Welcome Email #1 - Immediate Welcome',
    subject: '🎉 Welcome to Internet Business School, {{params.firstName}}!',
    category: 'welcome',
    tags: ['welcome', 'onboarding', 'sequence-1'],
    htmlContent: createBrandedEmailHTML(`
      <h2>Welcome to Your Journey, {{params.firstName}}! 🚀</h2>
      
      <p>I'm Kenny Nwokoye, and I'm personally excited to welcome you to Internet Business School - Nigeria's premier platform for digital entrepreneurship education.</p>
      
      <p>You've just taken the most important step toward building your online empire. Whether you're starting from scratch or looking to scale your existing business, you're now part of a community of ambitious entrepreneurs who refuse to settle for average.</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-left: 4px solid ${EMAIL_STYLES.secondaryColor};">
        <h3>What Happens Next:</h3>
        <ul>
          <li>✅ <strong>Step 1:</strong> Complete your profile setup</li>
          <li>📚 <strong>Step 2:</strong> Access your first course materials</li>
          <li>🎯 <strong>Step 3:</strong> Join our private community</li>
          <li>💰 <strong>Step 4:</strong> Start building your first income stream</li>
        </ul>
      </div>
      
      <p><strong>Your login details:</strong></p>
      <ul>
        <li>Email: {{params.email}}</li>
        <li>Dashboard: <a href="{{params.dashboardUrl}}">{{params.dashboardUrl}}</a></li>
      </ul>
      
      <center>
        <a href="{{params.dashboardUrl}}" class="cta-button">Access Your Dashboard Now 🚀</a>
      </center>
      
      <p>Over the next few days, I'll be sending you exclusive training materials and insider strategies that have helped thousands of Nigerians build successful online businesses.</p>
      
      <p>Get ready to Master the Internet and Build Your Empire!</p>
      
      <p>To your success,<br>
      <strong>Kenny Nwokoye</strong><br>
      Founder, Internet Business School</p>
      
      <p><em>P.S. Keep an eye on your inbox - tomorrow I'm sharing the #1 mistake that keeps 95% of online entrepreneurs broke (and how to avoid it).</em></p>
    `, 'Welcome to Internet Business School'),
    textContent: `Welcome to Internet Business School, {{params.firstName}}!

I'm Kenny Nwokoye, and I'm excited to welcome you to Nigeria's premier platform for digital entrepreneurship education.

What Happens Next:
- Complete your profile setup
- Access your first course materials  
- Join our private community
- Start building your first income stream

Your Dashboard: {{params.dashboardUrl}}

Get ready to Master the Internet and Build Your Empire!

Kenny Nwokoye
Founder, Internet Business School`
  },
  
  {
    id: 'welcome-2',
    name: 'Welcome Email #2 - First Success Strategy',
    subject: '🔥 The #1 Mistake Keeping 95% of Entrepreneurs Broke',
    category: 'welcome',
    tags: ['welcome', 'onboarding', 'sequence-2', 'education'],
    htmlContent: createBrandedEmailHTML(`
      <h2>The Truth About Online Business Success 💎</h2>
      
      <p>Hey {{params.firstName}},</p>
      
      <p>Yesterday I promised to share the #1 mistake that keeps 95% of online entrepreneurs broke. Here it is:</p>
      
      <div style="background-color: #fff3cd; padding: 25px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #ffc107;">
        <h3>❌ MISTAKE: Trying to learn everything before taking action</h3>
        <p>Most people spend months "getting ready to get ready" - consuming course after course, watching video after video, but never actually building anything.</p>
      </div>
      
      <div style="background-color: #d4edda; padding: 25px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #28a745;">
        <h3>✅ SOLUTION: The 20% Rule</h3>
        <p>Learn 20% of what you need, then immediately apply it. This creates momentum and real results, not just theoretical knowledge.</p>
      </div>
      
      <p><strong>Here's your first assignment:</strong></p>
      <ol>
        <li>Pick ONE course from your dashboard</li>
        <li>Watch ONLY the first 2 modules</li>
        <li>Implement what you learn within 24 hours</li>
        <li>Document your results (even if small)</li>
      </ol>
      
      <center>
        <a href="{{params.dashboardUrl}}" class="cta-button">Choose Your First Course 🎯</a>
      </center>
      
      <p>Remember: <em>Imperfect action beats perfect inaction every time.</em></p>
      
      <p>Tomorrow, I'll share the simple 3-step framework I use to validate any business idea in under 48 hours.</p>
      
      <p>Keep taking action,<br>
      <strong>Kenny Nwokoye</strong></p>
    `, 'The #1 Mistake Keeping Entrepreneurs Broke'),
    textContent: `The #1 Mistake Keeping 95% of Entrepreneurs Broke

Hey {{params.firstName}},

MISTAKE: Trying to learn everything before taking action
Most people spend months "getting ready to get ready" - consuming course after course, but never actually building anything.

SOLUTION: The 20% Rule
Learn 20% of what you need, then immediately apply it.

Your Assignment:
1. Pick ONE course from your dashboard
2. Watch ONLY the first 2 modules
3. Implement what you learn within 24 hours
4. Document your results

Dashboard: {{params.dashboardUrl}}

Keep taking action,
Kenny Nwokoye`
  },
  
  {
    id: 'welcome-3',
    name: 'Welcome Email #3 - Business Validation Framework',
    subject: '⚡ Validate ANY Business Idea in 48 Hours (Free Framework)',
    category: 'welcome',
    tags: ['welcome', 'onboarding', 'sequence-3', 'framework'],
    htmlContent: createBrandedEmailHTML(`
      <h2>The 48-Hour Validation Framework ⚡</h2>
      
      <p>{{params.firstName}}, this is the framework that has saved me (and my students) from wasting months on ideas that would never work.</p>
      
      <div style="background-color: ${EMAIL_STYLES.backgroundColor}; padding: 25px; margin: 20px 0; border-radius: 8px;">
        <h3>🔍 The 48-Hour Validation Framework</h3>
        
        <h4>Day 1 (Research & Validate):</h4>
        <ul>
          <li><strong>Hour 1-2:</strong> Define your target customer precisely</li>
          <li><strong>Hour 3-6:</strong> Research existing solutions and competitors</li>
          <li><strong>Hour 7-12:</strong> Survey 20 potential customers</li>
        </ul>
        
        <h4>Day 2 (Test & Confirm):</h4>
        <ul>
          <li><strong>Hour 13-18:</strong> Create a simple landing page</li>
          <li><strong>Hour 19-24:</strong> Run a small paid ad test</li>
          <li><strong>Hour 25-48:</strong> Analyze results and make GO/NO-GO decision</li>
        </ul>
      </div>
      
      <p><strong>Success Metrics (You need at least 2 of these):</strong></p>
      <ul>
        <li>✅ 15+ people say they'd pay for your solution</li>
        <li>✅ 3+ people ask "when can I buy this?"</li>
        <li>✅ 5+ email signups from your landing page test</li>
        <li>✅ Competitors are charging ₦10,000+ for similar solutions</li>
      </ul>
      
      <center>
        <a href="{{params.dashboardUrl}}/courses/business-validation" class="cta-button">Get Full Framework + Templates 📋</a>
      </center>
      
      <p><strong>Pro Tip:</strong> I've included ready-to-use survey templates, landing page examples, and ad scripts in your member area. Everything you need to validate your next big idea!</p>
      
      <p>This framework has a 87% accuracy rate in predicting business success. Use it before investing serious time or money into any venture.</p>
      
      <p>Ready to build something that actually works?</p>
      
      <p>To your validated success,<br>
      <strong>Kenny Nwokoye</strong></p>
      
      <p><em>P.S. I used this exact framework to validate Internet Business School before building it. The results? You're reading this email as part of a thriving community of entrepreneurs! 🚀</em></p>
    `, '48-Hour Business Validation Framework'),
    textContent: `The 48-Hour Validation Framework

{{params.firstName}}, this framework has saved me and my students from wasting months on ideas that would never work.

Day 1 (Research & Validate):
- Hour 1-2: Define your target customer precisely
- Hour 3-6: Research existing solutions and competitors  
- Hour 7-12: Survey 20 potential customers

Day 2 (Test & Confirm):
- Hour 13-18: Create a simple landing page
- Hour 19-24: Run a small paid ad test
- Hour 25-48: Analyze results and make GO/NO-GO decision

Success Metrics (Need at least 2):
- 15+ people say they'd pay for your solution
- 3+ people ask "when can I buy this?"
- 5+ email signups from landing page test
- Competitors charging ₦10,000+ for similar solutions

Get full framework: {{params.dashboardUrl}}/courses/business-validation

To your validated success,
Kenny Nwokoye`
  }
];

// Cart Abandonment Sequence
export const cartAbandonmentSequence: EmailTemplate[] = [
  {
    id: 'cart-1',
    name: 'Cart Abandonment #1 - Immediate Recovery',
    subject: '🛒 Your course is waiting, {{params.firstName}}...',
    category: 'cart_abandonment',
    tags: ['cart_abandonment', 'recovery', 'sequence-1'],
    htmlContent: createBrandedEmailHTML(`
      <h2>Don't Miss Out! 🎯</h2>
      
      <p>Hi {{params.firstName}},</p>
      
      <p>I noticed you were interested in <strong>{{params.courseName}}</strong> but didn't complete your enrollment. No worries - I've saved your spot!</p>
      
      <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px; border: 2px solid ${EMAIL_STYLES.secondaryColor};">
        <h3>Your Reserved Course:</h3>
        <p><strong>{{params.courseName}}</strong></p>
        <p>Investment: <span style="font-size: 18px; color: ${EMAIL_STYLES.secondaryColor};">₦{{params.cartValue}}</span></p>
      </div>
      
      <p><strong>Quick reminder of what you get:</strong></p>
      <ul>
        <li>✅ Complete step-by-step training modules</li>
        <li>✅ Downloadable resources and templates</li>
        <li>✅ Private community access</li>
        <li>✅ Direct support from Kenny</li>
        <li>✅ 30-day money-back guarantee</li>
      </ul>
      
      <center>
        <a href="{{params.dashboardUrl}}/checkout/{{params.courseId}}" class="cta-button">Complete Your Enrollment 🚀</a>
      </center>
      
      <p>Questions? Simply reply to this email - I personally read and respond to every message.</p>
      
      <p>To your success,<br>
      <strong>Kenny Nwokoye</strong></p>
    `, 'Your Course is Waiting'),
    textContent: `Don't Miss Out!

Hi {{params.firstName}},

I noticed you were interested in {{params.courseName}} but didn't complete your enrollment. I've saved your spot!

Your Reserved Course: {{params.courseName}}
Investment: ₦{{params.cartValue}}

What you get:
- Complete step-by-step training modules
- Downloadable resources and templates  
- Private community access
- Direct support from Kenny
- 30-day money-back guarantee

Complete enrollment: {{params.dashboardUrl}}/checkout/{{params.courseId}}

To your success,
Kenny Nwokoye`
  },
  
  {
    id: 'cart-2',
    name: 'Cart Abandonment #2 - Social Proof',
    subject: '👥 See what others are saying about {{params.courseName}}',
    category: 'cart_abandonment',
    tags: ['cart_abandonment', 'social_proof', 'sequence-2'],
    htmlContent: createBrandedEmailHTML(`
      <h2>Real Students, Real Results 🌟</h2>
      
      <p>{{params.firstName}}, you're still thinking about <strong>{{params.courseName}}</strong>?</p>
      
      <p>I get it. Investing in your education is a big decision. That's why I want you to hear from students who've already taken this journey:</p>
      
      <div style="background-color: #e8f5e8; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #28a745;">
        <p><em>"This course changed everything for me. I went from struggling to make ₦50,000 online to earning ₦500,000+ per month. Kenny's strategies actually work!"</em></p>
        <p><strong>- Adaora O., Lagos</strong></p>
      </div>
      
      <div style="background-color: #e8f5e8; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #28a745;">
        <p><em>"I was skeptical at first, but Kenny's step-by-step approach made everything so clear. I launched my first product in just 3 weeks!"</em></p>
        <p><strong>- Emeka C., Abuja</strong></p>
      </div>
      
      <div style="background-color: #e8f5e8; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #28a745;">
        <p><em>"The private community alone is worth the price. The support and networking opportunities are incredible."</em></p>
        <p><strong>- Fatima A., Kano</strong></p>
      </div>
      
      <p><strong>Join 2,847+ successful students</strong> who have transformed their lives with Internet Business School.</p>
      
      <center>
        <a href="{{params.dashboardUrl}}/checkout/{{params.courseId}}" class="cta-button">Join Them Today 🎯</a>
      </center>
      
      <p>Remember: You're protected by our 30-day money-back guarantee. If you're not completely satisfied, get a full refund - no questions asked.</p>
      
      <p>Your success story could be next,<br>
      <strong>Kenny Nwokoye</strong></p>
    `, 'Real Students, Real Results'),
    textContent: `Real Students, Real Results

{{params.firstName}}, still thinking about {{params.courseName}}?

Here's what students are saying:

"This course changed everything for me. I went from struggling to make ₦50,000 online to earning ₦500,000+ per month." - Adaora O., Lagos

"Kenny's step-by-step approach made everything clear. I launched my first product in just 3 weeks!" - Emeka C., Abuja

"The private community alone is worth the price. The support and networking opportunities are incredible." - Fatima A., Kano

Join 2,847+ successful students: {{params.dashboardUrl}}/checkout/{{params.courseId}}

30-day money-back guarantee included.

Your success story could be next,
Kenny Nwokoye`
  },
  
  {
    id: 'cart-3',
    name: 'Cart Abandonment #3 - Urgency + Bonus',
    subject: '⏰ {{params.firstName}}, your spot expires in 24 hours + BONUS',
    category: 'cart_abandonment',
    tags: ['cart_abandonment', 'urgency', 'bonus', 'sequence-3'],
    htmlContent: createBrandedEmailHTML(`
      <h2>⏰ Final 24 Hours + Exclusive Bonus</h2>
      
      <p>{{params.firstName}},</p>
      
      <p>Your reserved spot for <strong>{{params.courseName}}</strong> expires in just 24 hours. After that, you'll need to join the waiting list.</p>
      
      <p><strong>But here's the thing...</strong></p>
      
      <p>I don't want you to miss out, so I'm adding an exclusive bonus for you:</p>
      
      <div style="background-color: #fff3cd; padding: 25px; margin: 20px 0; border-radius: 8px; text-align: center; border: 2px solid #ffc107;">
        <h3>🎁 EXCLUSIVE BONUS</h3>
        <p><strong>"90-Day Action Plan Template"</strong></p>
        <p><em>Value: ₦15,000</em></p>
        <p>My personal step-by-step roadmap for implementing everything you learn in the course. This bonus is only available for the next 24 hours!</p>
      </div>
      
      <p><strong>Your complete package now includes:</strong></p>
      <ul>
        <li>✅ {{params.courseName}} (Complete Training)</li>
        <li>✅ Private Community Access</li>
        <li>✅ All Course Resources & Templates</li>
        <li>✅ Direct Support from Kenny</li>
        <li>✅ 30-Day Money-Back Guarantee</li>
        <li>🎁 <strong>90-Day Action Plan Template (₦15,000 value)</strong></li>
      </ul>
      
      <p style="text-align: center; background-color: #f8d7da; padding: 15px; border-radius: 5px; color: #721c24;">
        <strong>⏰ This offer expires in 24 hours</strong><br>
        Don't let this opportunity slip away!
      </p>
      
      <center>
        <a href="{{params.dashboardUrl}}/checkout/{{params.courseId}}?bonus=action-plan" class="cta-button">Claim Your Spot + Bonus Now 🚀</a>
      </center>
      
      <p>This is your moment, {{params.firstName}}. Take action now!</p>
      
      <p>To your success,<br>
      <strong>Kenny Nwokoye</strong></p>
    `, 'Final 24 Hours + Exclusive Bonus'),
    textContent: `Final 24 Hours + Exclusive Bonus

{{params.firstName}},

Your reserved spot for {{params.courseName}} expires in 24 hours.

EXCLUSIVE BONUS: "90-Day Action Plan Template" (₦15,000 value)
My personal roadmap for implementing everything you learn.

Your complete package:
- {{params.courseName}} (Complete Training)
- Private Community Access
- All Course Resources & Templates  
- Direct Support from Kenny
- 30-Day Money-Back Guarantee
- 90-Day Action Plan Template (₦15,000 value)

This offer expires in 24 hours!

Claim your spot: {{params.dashboardUrl}}/checkout/{{params.courseId}}?bonus=action-plan

To your success,
Kenny Nwokoye`
  },
  
  {
    id: 'cart-4',
    name: 'Cart Abandonment #4 - Final Notice',
    subject: '🚨 Last call, {{params.firstName}} - spot released in 2 hours',
    category: 'cart_abandonment',
    tags: ['cart_abandonment', 'final_notice', 'sequence-4'],
    htmlContent: createBrandedEmailHTML(`
      <h2>🚨 This is it, {{params.firstName}}</h2>
      
      <p>In 2 hours, your reserved spot for <strong>{{params.courseName}}</strong> will be released to the waiting list.</p>
      
      <p>I've held this spot for you because I believe in your potential to succeed. But I can't hold it forever.</p>
      
      <div style="background-color: #f8d7da; padding: 20px; margin: 20px 0; border-radius: 8px; text-align: center; border: 2px solid #dc3545;">
        <h3>⏰ FINAL WARNING</h3>
        <p><strong>2 Hours Remaining</strong></p>
        <p>After this, you'll need to join the waiting list for the next enrollment period (typically 30-60 days).</p>
      </div>
      
      <p>Here's what you're about to miss:</p>
      <ul>
        <li>❌ {{params.courseName}} training modules</li>
        <li>❌ Private community with 2,847+ entrepreneurs</li>
        <li>❌ Direct access to Kenny for support</li>
        <li>❌ Downloadable templates and resources</li>
        <li>❌ 90-Day Action Plan bonus (₦15,000 value)</li>
        <li>❌ 30-day money-back guarantee</li>
      </ul>
      
      <p><strong>The choice is yours:</strong></p>
      <ul>
        <li>✅ Take action now and start your transformation today</li>
        <li>❌ Wait another 30-60 days for the next enrollment</li>
      </ul>
      
      <center>
        <a href="{{params.dashboardUrl}}/checkout/{{params.courseId}}" class="cta-button">Secure Your Spot NOW ⚡</a>
      </center>
      
      <p>Don't let "what if" haunt you for the next 60 days.</p>
      
      <p>This is your moment. Seize it!</p>
      
      <p><strong>Kenny Nwokoye</strong><br>
      <em>Founder, Internet Business School</em></p>
      
      <p><small>After this email, your spot will be released. I won't send any more reminders about this course.</small></p>
    `, 'Last Call - 2 Hours Remaining'),
    textContent: `This is it, {{params.firstName}}

In 2 hours, your spot for {{params.courseName}} will be released to the waiting list.

FINAL WARNING: 2 Hours Remaining

After this, you'll wait 30-60 days for next enrollment.

What you're missing:
- {{params.courseName}} training modules
- Private community with 2,847+ entrepreneurs  
- Direct access to Kenny for support
- Downloadable templates and resources
- 90-Day Action Plan bonus (₦15,000 value)
- 30-day money-back guarantee

The choice is yours:
✅ Take action now and start today
❌ Wait another 30-60 days

Secure your spot: {{params.dashboardUrl}}/checkout/{{params.courseId}}

Don't let "what if" haunt you.

Kenny Nwokoye
Founder, Internet Business School`
  }
];

// Course Completion Templates
export const courseCompletionTemplates: EmailTemplate[] = [
  {
    id: 'course-completion',
    name: 'Course Completion Celebration',
    subject: '🎉 Congratulations, {{params.firstName}}! You did it!',
    category: 'course',
    tags: ['completion', 'celebration', 'achievement'],
    htmlContent: createBrandedEmailHTML(`
      <h2>🎉 You're Now Officially Certified! 🎉</h2>
      
      <p>{{params.firstName}}, I am so proud of you!</p>
      
      <p>You've just completed <strong>{{params.courseName}}</strong> and joined an elite group of entrepreneurs who actually follow through on their commitments.</p>
      
      <div style="background-color: #d4edda; padding: 25px; margin: 20px 0; border-radius: 8px; text-align: center; border: 2px solid #28a745;">
        <h3>🏆 ACHIEVEMENT UNLOCKED</h3>
        <p><strong>{{params.courseName}} Graduate</strong></p>
        <p>You're now equipped with the strategies and frameworks to build a successful online business!</p>
      </div>
      
      <p><strong>But this is just the beginning...</strong></p>
      
      <p>Based on your completion of {{params.courseName}}, I have some special recommendations for your next steps:</p>
      
      <div style="background-color: #e8f4fd; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <h4>🚀 Recommended Next Courses:</h4>
        <ul>
          <li><strong>Advanced Digital Marketing Mastery</strong> - Scale your reach and impact</li>
          <li><strong>High-Ticket Sales Blueprint</strong> - Increase your average transaction value</li>
          <li><strong>Business Automation Systems</strong> - Work smarter, not harder</li>
        </ul>
      </div>
      
      <center>
        <a href="{{params.dashboardUrl}}/courses/recommended" class="cta-button">View Your Recommended Path 🎯</a>
      </center>
      
      <p><strong>Don't forget to:</strong></p>
      <ul>
        <li>📸 Share your achievement in our private community</li>
        <li>📋 Download your completion certificate</li>
        <li>💼 Update your LinkedIn profile with your new skills</li>
        <li>🎯 Set your next learning goal</li>
      </ul>
      
      <p>You've proven you have what it takes. Now let's take it to the next level!</p>
      
      <p>Congratulations again, and here's to your continued success!</p>
      
      <p><strong>Kenny Nwokoye</strong><br>
      <em>Proud of your achievement</em></p>
    `, 'Course Completion Celebration'),
    textContent: `Congratulations, {{params.firstName}}! You did it!

You've completed {{params.courseName}} and joined an elite group of entrepreneurs who follow through.

ACHIEVEMENT UNLOCKED: {{params.courseName}} Graduate

Recommended next courses:
- Advanced Digital Marketing Mastery
- High-Ticket Sales Blueprint  
- Business Automation Systems

View recommendations: {{params.dashboardUrl}}/courses/recommended

Don't forget to:
- Share your achievement in our community
- Download your completion certificate
- Update your LinkedIn profile
- Set your next learning goal

Congratulations and here's to your continued success!

Kenny Nwokoye`
  },
  
  {
    id: 'course-reminder',
    name: 'Course Progress Reminder',
    subject: '📚 {{params.firstName}}, continue your momentum in {{params.courseName}}',
    category: 'course',
    tags: ['reminder', 'progress', 'engagement'],
    htmlContent: createBrandedEmailHTML(`
      <h2>Don't Lose Your Momentum! 🚀</h2>
      
      <p>Hey {{params.firstName}},</p>
      
      <p>I noticed you started <strong>{{params.courseName}}</strong> but haven't been back in a few days. No judgment - life happens!</p>
      
      <p>But here's the thing about momentum: it's easier to maintain than to restart.</p>
      
      <div style="background-color: #fff3cd; padding: 20px; margin: 20px 0; border-radius: 8px; border-left: 4px solid #ffc107;">
        <p><strong>💡 Pro Tip:</strong> Students who complete courses within 30 days are 3x more likely to implement what they learn and see real results.</p>
      </div>
      
      <p><strong>Quick suggestion:</strong> Set aside just 15 minutes today to watch the next lesson. Small, consistent progress beats sporadic intense sessions every time.</p>
      
      <center>
        <a href="{{params.dashboardUrl}}/courses/{{params.courseId}}" class="cta-button">Continue Where You Left Off 📚</a>
      </center>
      
      <p>Your future self will thank you for taking action today!</p>
      
      <p>Cheering you on,<br>
      <strong>Kenny Nwokoye</strong></p>
      
      <p><em>P.S. If you're stuck on something specific, just reply to this email. I personally read and respond to every message.</em></p>
    `, 'Continue Your Learning Journey'),
    textContent: `Don't Lose Your Momentum!

Hey {{params.firstName}},

I noticed you started {{params.courseName}} but haven't been back in a few days.

Pro Tip: Students who complete courses within 30 days are 3x more likely to see real results.

Quick suggestion: Set aside 15 minutes today to watch the next lesson.

Continue learning: {{params.dashboardUrl}}/courses/{{params.courseId}}

Your future self will thank you!

Kenny Nwokoye`
  }
];

// Affiliate Templates
export const affiliateTemplates: EmailTemplate[] = [
  {
    id: 'affiliate-approval',
    name: 'Affiliate Application Approved',
    subject: '🎉 Welcome to the IBS Affiliate Program, {{params.firstName}}!',
    category: 'affiliate',
    tags: ['affiliate', 'approval', 'welcome'],
    htmlContent: createBrandedEmailHTML(`
      <h2>🎉 You're In! Welcome to the IBS Affiliate Family!</h2>
      
      <p>{{params.firstName}}, congratulations! Your application to join the Internet Business School Affiliate Program has been approved!</p>
      
      <p>You're now part of an exclusive group of entrepreneurs who earn while helping others transform their lives through quality education.</p>
      
      <div style="background-color: #d4edda; padding: 25px; margin: 20px 0; border-radius: 8px; text-align: center;">
        <h3>🚀 Your Affiliate Details</h3>
        <p><strong>Affiliate Code:</strong> {{params.affiliateCode}}</p>
        <p><strong>Commission Rate:</strong> {{params.commissionRate}}% on all sales</p>
        <p><strong>Payment Schedule:</strong> Every 2 weeks via bank transfer</p>
      </div>
      
      <center>
        <a href="{{params.dashboardUrl}}/affiliate/dashboard" class="cta-button">Access Your Affiliate Dashboard 📊</a>
      </center>
      
      <p><strong>What's Next?</strong></p>
      <ol>
        <li>📱 <strong>Get Your Links:</strong> Generate your unique affiliate links for each course</li>
        <li>📋 <strong>Download Marketing Materials:</strong> Professional banners, email templates, and sales scripts</li>
        <li>🎯 <strong>Join Our Affiliate Training:</strong> Weekly live sessions on effective promotion strategies</li>
        <li>💰 <strong>Start Earning:</strong> Share your links and watch your commissions grow!</li>
      </ol>
      
      <div style="background-color: #e8f4fd; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <h4>🎁 Exclusive Affiliate Bonuses:</h4>
        <ul>
          <li>✅ Free access to all IBS courses (₦500,000+ value)</li>
          <li>✅ Monthly affiliate training sessions</li>
          <li>✅ Dedicated affiliate support team</li>
          <li>✅ Performance bonuses for top affiliates</li>
          <li>✅ Early access to new courses and promotions</li>
        </ul>
      </div>
      
      <p><strong>Affiliate Success Tips:</strong></p>
      <ul>
        <li>🎯 <strong>Be Authentic:</strong> Only promote courses you believe in</li>
        <li>📱 <strong>Use Multiple Channels:</strong> Social media, email, content marketing</li>
        <li>💬 <strong>Share Your Story:</strong> Personal transformation stories convert best</li>
        <li>📊 <strong>Track Your Results:</strong> Use your dashboard to optimize performance</li>
      </ul>
      
      <p>Our top affiliates earn ₦200,000-₦1,000,000+ per month. With the right strategy and consistent effort, you can too!</p>
      
      <p>Welcome to the family, and here's to your success!</p>
      
      <p><strong>Kenny Nwokoye</strong><br>
      <em>Founder, Internet Business School</em></p>
      
      <p><em>P.S. Check your dashboard for your first affiliate training session scheduled for this week!</em></p>
    `, 'Welcome to IBS Affiliate Program'),
    textContent: `You're In! Welcome to the IBS Affiliate Family!

{{params.firstName}}, congratulations! Your affiliate application has been approved!

Your Affiliate Details:
- Affiliate Code: {{params.affiliateCode}}
- Commission Rate: {{params.commissionRate}}%
- Payment: Every 2 weeks via bank transfer

Dashboard: {{params.dashboardUrl}}/affiliate/dashboard

What's Next:
1. Get your unique affiliate links
2. Download marketing materials
3. Join weekly affiliate training sessions
4. Start earning commissions!

Exclusive Affiliate Bonuses:
- Free access to all IBS courses (₦500,000+ value)
- Monthly training sessions
- Dedicated support team
- Performance bonuses
- Early access to new courses

Success Tips:
- Be authentic - only promote what you believe in
- Use multiple channels
- Share your transformation story
- Track your results

Our top affiliates earn ₦200,000-₦1,000,000+ monthly!

Welcome to the family!

Kenny Nwokoye
Founder, Internet Business School`
  }
];

// Marketing Campaign Templates
export const marketingTemplates: EmailTemplate[] = [
  {
    id: 'weekly-newsletter',
    name: 'Weekly Newsletter Template',
    subject: '📰 This Week in Internet Business: {{params.weeklyTopic}}',
    category: 'marketing',
    tags: ['newsletter', 'weekly', 'education'],
    htmlContent: createBrandedEmailHTML(`
      <h2>📰 This Week in Internet Business</h2>
      
      <p>Hey {{params.firstName}},</p>
      
      <p>Welcome to your weekly dose of actionable internet business insights! This week's focus: <strong>{{params.weeklyTopic}}</strong></p>
      
      <div style="background-color: ${EMAIL_STYLES.backgroundColor}; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <h3>🎯 This Week's Strategy Spotlight</h3>
        <p>{{params.strategyContent}}</p>
      </div>
      
      <div style="background-color: #f8f9fa; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <h3>📊 Student Success Story</h3>
        <p>{{params.successStory}}</p>
      </div>
      
      <div style="background-color: #e8f4fd; padding: 20px; margin: 20px 0; border-radius: 8px;">
        <h3>🔥 This Week's Hot Topic</h3>
        <p>{{params.hotTopic}}</p>
      </div>
      
      <center>
        <a href="{{params.dashboardUrl}}" class="cta-button">Continue Your Learning Journey 🚀</a>
      </center>
      
      <p><strong>Quick Action Item for This Week:</strong></p>
      <p>{{params.actionItem}}</p>
      
      <p>Keep building your empire!</p>
      
      <p><strong>Kenny Nwokoye</strong><br>
      <em>Your Internet Business Mentor</em></p>
    `, 'Weekly Newsletter'),
    textContent: `This Week in Internet Business

Hey {{params.firstName}},

This week's focus: {{params.weeklyTopic}}

Strategy Spotlight: {{params.strategyContent}}

Student Success: {{params.successStory}}

Hot Topic: {{params.hotTopic}}

Continue learning: {{params.dashboardUrl}}

Action Item: {{params.actionItem}}

Keep building your empire!

Kenny Nwokoye`
  }
];

// Utility functions for template management
export function getTemplateById(id: string): EmailTemplate | undefined {
  const allTemplates = [
    ...welcomeSequence,
    ...cartAbandonmentSequence,
    ...courseCompletionTemplates,
    ...affiliateTemplates,
    ...marketingTemplates,
  ];
  
  return allTemplates.find(template => template.id === id);
}

export function getTemplatesByCategory(category: EmailTemplate['category']): EmailTemplate[] {
  const allTemplates = [
    ...welcomeSequence,
    ...cartAbandonmentSequence,
    ...courseCompletionTemplates,
    ...affiliateTemplates,
    ...marketingTemplates,
  ];
  
  return allTemplates.filter(template => template.category === category);
}

export function getTemplatesByTag(tag: string): EmailTemplate[] {
  const allTemplates = [
    ...welcomeSequence,
    ...cartAbandonmentSequence,
    ...courseCompletionTemplates,
    ...affiliateTemplates,
    ...marketingTemplates,
  ];
  
  return allTemplates.filter(template => template.tags.includes(tag));
}

// Email personalization utilities
export function personalizeEmailContent(
  template: EmailTemplate,
  data: EmailTemplateData
): { subject: string; htmlContent: string; textContent: string } {
  const personalizedSubject = personalizeString(template.subject, data);
  const personalizedHtml = personalizeString(template.htmlContent, data);
  const personalizedText = personalizeString(template.textContent, data);
  
  return {
    subject: personalizedSubject,
    htmlContent: personalizedHtml,
    textContent: personalizedText,
  };
}

function personalizeString(content: string, data: EmailTemplateData): string {
  let personalized = content;
  
  // Replace all {{params.key}} placeholders
  Object.entries(data).forEach(([key, value]) => {
    const placeholder = `{{params.${key}}}`;
    personalized = personalized.replace(new RegExp(placeholder, 'g'), String(value || ''));
  });
  
  return personalized;
}