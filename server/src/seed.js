import { config } from './config.js';
import { Settings } from './models/Settings.js';
import { User } from './models/User.js';
import { Service, Project, Product, Package, Faq, Testimonial } from './models/Content.js';
import {
  defaultSettings,
  defaultServices,
  defaultProjects,
  defaultProducts,
  defaultPackages,
  defaultFaqs,
  defaultTestimonials,
} from './defaults.js';

async function seedCollection(Model, docs) {
  if ((await Model.estimatedDocumentCount()) === 0) await Model.insertMany(docs);
}

/** Runs on every start: creates settings/content on first run and the first admin user. */
export async function ensureInitialData({ force = false } = {}) {
  const firstRun = !(await Settings.exists({ _id: 'main' }));
  if (firstRun) {
    await Settings.create(defaultSettings);
    console.log('[seed] default settings created');
  }
  if (firstRun || force) {
    await seedCollection(Service, defaultServices);
    await seedCollection(Project, defaultProjects);
    await seedCollection(Product, defaultProducts);
    await seedCollection(Package, defaultPackages);
    await seedCollection(Faq, defaultFaqs);
    await seedCollection(Testimonial, defaultTestimonials);
    console.log('[seed] default content added');
  }

  if ((await User.estimatedDocumentCount()) === 0) {
    const { name, email, password } = config.admin;
    if (!email || !password) {
      console.warn('[seed] No users exist. Set ADMIN_EMAIL and ADMIN_PASSWORD in .env to create the first admin.');
      return;
    }
    const user = new User({ name, email, role: 'admin' });
    await user.setPassword(password);
    await user.save();
    console.log(`[seed] admin user created: ${email} (change the password after first login)`);
  }
}
