/* Shared, dependency-free catalog helpers. Classic script also works on file://. */
(function(root){
  "use strict";
  const compare = (a,b) => String(a || "").localeCompare(String(b || ""), undefined, {numeric:true, sensitivity:"base"});
  const compact = value => String(value || "").normalize("NFKC").toLocaleLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const id = model => model.provider + "/" + model.model;

  // Unify equivalent local llama.cpp provider slugs (e.g. "local" and "llamacpp")
  // into a single picker category while preserving raw archive paths and deep links.
  const LLAMACPP_SLUGS = new Set(["local", "llamacpp"]);
  const LLAMACPP_DISPLAYS = new Set(["local", "llamacpp", "localllamacpp"]);
  function normalizeProviderSlug(slug, display){
    const slugKey = compact(slug);
    const displayKey = compact(display);
    if(LLAMACPP_SLUGS.has(slugKey) || LLAMACPP_DISPLAYS.has(displayKey)) return "local";
    return String(slug || "").trim().toLowerCase();
  }
  function canonicalProvider(model){
    const slug = normalizeProviderSlug(model.provider, model.provider_display);
    if(slug === "local") return {slug:"local", display:"Local (llama.cpp)"};
    return {slug, display:model.provider_display || model.provider};
  }
  function testedTimestamp(model, runMetrics){
    const run = runMetrics && model.path ? runMetrics[model.path] : null;
    if(run && run.status === "completed" && typeof run.completed_at === "string" && run.completed_at){
      return {timestamp:run.completed_at, date:run.completed_at.slice(0, 10)};
    }
    const added = typeof model.added === "string" ? model.added.trim() : "";
    if(added) return {timestamp:added + "T00:00:00.000Z", date:added};
    return {timestamp:"", date:""};
  }

  function create(models, runMetrics){
    // Deduplicate accidental exact ID/path repeats while keeping every distinct
    // archived submission selectable as its own row. Never mutate input records.
    const seenIds = new Set(), seenPaths = new Set();
    const unique = [];
    (models || []).forEach((model, order) => {
      if(!model || !model.provider || !model.model) return;
      const modelKey = id(model);
      const pathKey = model.path || "";
      if(seenIds.has(modelKey) || (pathKey && seenPaths.has(pathKey))) return;
      seenIds.add(modelKey);
      if(pathKey) seenPaths.add(pathKey);
      unique.push({model, order});
    });

    const metaMap = new Map();
    for(const item of unique){
      const {model, order} = item;
      const group = canonicalProvider(model);
      const tested = testedTimestamp(model, runMetrics);
      metaMap.set(id(model), {
        id:id(model),
        order,
        providerSlug:group.slug,
        providerDisplay:group.display,
        testedDate:tested.date,
        testedTimestamp:tested.timestamp,
        runLabel:"",
        runCount:1,
        newestRank:0
      });
    }

    // Disambiguate separate archived runs of the same model within a unified provider
    // (for example local/ vs llamacpp/ runs of the same GGUF) so they never look like
    // accidental duplicates in the picker.
    const labelBucket = bucket => {
      if(bucket.length < 2) return;
      bucket.sort((a,b) => {
        const ma = metaMap.get(id(a.model)), mb = metaMap.get(id(b.model));
        return (ma.testedTimestamp || "").localeCompare(mb.testedTimestamp || "") ||
          ma.order - mb.order ||
          compare(id(a.model), id(b.model));
      });
      bucket.forEach((item, idx) => {
        const info = metaMap.get(id(item.model));
        info.runLabel = "Run " + (idx + 1);
        info.runCount = bucket.length;
      });
    };
    const bySlug = new Map(), byName = new Map();
    for(const item of unique){
      const info = metaMap.get(id(item.model));
      const slugKey = info.providerSlug + "::" + item.model.model;
      if(!bySlug.has(slugKey)) bySlug.set(slugKey, []);
      bySlug.get(slugKey).push(item);
      const nameKey = info.providerSlug + "::" + (compact(item.model.model_display || item.model.model) || item.model.model);
      if(!byName.has(nameKey)) byName.set(nameKey, []);
      byName.get(nameKey).push(item);
    }
    for(const bucket of bySlug.values()) labelBucket(bucket);
    for(const bucket of byName.values()){
      if(bucket.length >= 2 && bucket.some(item => !metaMap.get(id(item.model)).runLabel)) labelBucket(bucket);
    }

    const compareByName = (a,b) => {
      const ma = metaMap.get(id(a)), mb = metaMap.get(id(b));
      return compare(ma.providerDisplay, mb.providerDisplay) ||
        compare(a.model_display || a.model, b.model_display || b.model) ||
        compare(ma.runLabel, mb.runLabel) ||
        compare(id(a), id(b));
    };
    const compareByNewest = (a,b) => {
      const ma = metaMap.get(id(a)), mb = metaMap.get(id(b));
      return (mb.testedTimestamp || "").localeCompare(ma.testedTimestamp || "") ||
        mb.order - ma.order ||
        compare(a.model_display || a.model, b.model_display || b.model);
    };

    const entries = unique.map(item => item.model).sort(compareByName);
    const newestOrder = entries.slice().sort(compareByNewest);
    newestOrder.forEach((model, idx) => {
      const info = metaMap.get(id(model));
      if(idx < 5) info.newestRank = idx + 1;
    });

    const groups = new Map();
    let localCount = 0, apiCount = 0;
    for(const model of entries){
      const info = metaMap.get(id(model));
      if(model.hosting === "local") localCount++; else apiCount++;
      if(!groups.has(info.providerSlug)){
        groups.set(info.providerSlug, {slug:info.providerSlug, display:info.providerDisplay, count:0});
      }
      groups.get(info.providerSlug).count++;
    }
    const providers = [...groups.values()].sort((a,b) => compare(a.display, b.display));

    return {
      models:entries,
      newestModels:newestOrder,
      providers,
      counts:{total:entries.length, api:apiCount, local:localCount},
      _meta:metaMap,
      _compareByName:compareByName,
      _compareByNewest:compareByNewest
    };
  }

  function meta(catalog, model){
    if(!catalog || !model) return null;
    const key = typeof model === "string" ? model : id(model);
    return catalog._meta ? (catalog._meta.get(key) || null) : null;
  }

  function newest(catalog, limit){
    const n = typeof limit === "number" && limit >= 0 ? limit : 5;
    return (catalog.newestModels || catalog.models).slice(0, n);
  }

  function filter(catalog, provider, query, options){
    const opts = options || {};
    const providerKey = provider ? normalizeProviderSlug(provider, provider) : "";
    const hosting = opts.hosting || "";
    const sort = opts.sort || "name";
    const tokens = String(query || "").normalize("NFKC").toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    const source = sort === "newest" && catalog.newestModels ? catalog.newestModels : catalog.models;
    return source.filter(model => {
      const info = meta(catalog, model);
      const groupSlug = info ? info.providerSlug : canonicalProvider(model).slug;
      const groupDisplay = info ? info.providerDisplay : canonicalProvider(model).display;
      if(providerKey && groupSlug !== providerKey) return false;
      if(hosting === "local" && model.hosting !== "local") return false;
      if(hosting === "api" && model.hosting === "local") return false;
      if(!tokens.length) return true;
      const text = compact([
        model.model_display, model.model,
        model.provider_display, model.provider,
        groupDisplay, groupSlug,
        groupSlug === "local" ? "llamacpp llama cpp" : "",
        model.hosting === "local" ? "local" : "API",
        model.weights === "open" ? "open weights" : model.weights === "closed" ? "proprietary closed" : "",
        info ? info.testedDate : model.added,
        info ? info.runLabel : ""
      ].join(" "));
      return tokens.every(token => text.includes(token));
    });
  }

  // This bare link identified the existing llama.cpp submission before a second
  // run of the same model was added. Preserve that established URL explicitly;
  // other ambiguous bare slugs must not be guessed.
  const legacyBareTargets = new Map([
    ["deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs", "llamacpp/deepseek-v4.1-flash-1017-uncensored-gsq-rco-iq2-xxs"]
  ]);
  function resolve(catalog, value){
    const exact = catalog.models.find(model => id(model) === value);
    if(exact) return exact;
    // Preserve old bare-slug links, but do not guess if providers share a slug.
    const matches = catalog.models.filter(model => model.model === value ||
      (model.aliases || []).some(alias => alias === value || model.provider + "/" + alias === value));
    if(matches.length === 1) return matches[0];
    const legacyTarget = legacyBareTargets.get(value);
    return legacyTarget ? matches.find(model => id(model) === legacyTarget) : undefined;
  }

  const api = {create, filter, newest, meta, id, resolve, normalizeProvider:normalizeProviderSlug};
  if(typeof module !== "undefined" && module.exports) module.exports = api;
  else root.ArenaCatalog = api;
})(typeof window !== "undefined" ? window : globalThis);
