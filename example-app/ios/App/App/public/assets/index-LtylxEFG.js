// \0vite/modulepreload-polyfill.js
(function polyfill() {
	const relList = document.createElement("link").relList;
	if (relList && relList.supports && relList.supports("modulepreload")) return;
	for (const link of document.querySelectorAll("link[rel=\"modulepreload\"]")) processPreload(link);
	new MutationObserver((mutations) => {
		for (const mutation of mutations) {
			if (mutation.type !== "childList") continue;
			for (const node of mutation.addedNodes) if (node.tagName === "LINK" && node.rel === "modulepreload") processPreload(node);
		}
	}).observe(document, {
		childList: true,
		subtree: true
	});
	function getFetchOpts(link) {
		const fetchOpts = {};
		if (link.integrity) fetchOpts.integrity = link.integrity;
		if (link.referrerPolicy) fetchOpts.referrerPolicy = link.referrerPolicy;
		if (link.crossOrigin === "use-credentials") fetchOpts.credentials = "include";
		else if (link.crossOrigin === "anonymous") fetchOpts.credentials = "omit";
		else fetchOpts.credentials = "same-origin";
		return fetchOpts;
	}
	function processPreload(link) {
		if (link.ep) return;
		link.ep = true;
		const fetchOpts = getFetchOpts(link);
		fetch(link.href, fetchOpts);
	}
})();
// node_modules/.bun/@capacitor+core@8.6.3/node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode$1;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode$1 || (ExceptionCode$1 = {}));
var CapacitorException$1 = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId$1 = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor$1 = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId$1(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException$1(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode$1.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException$1(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode$1.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException$1;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal$1 = (win) => win.Capacitor = createCapacitor$1(win);
var Capacitor$1 = /*#__PURE__*/ initCapacitorGlobal$1(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin$1 = Capacitor$1.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin$1 = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor$1.Exception(msg, ExceptionCode$1.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor$1.Exception(msg, ExceptionCode$1.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode$1 = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode$1 = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb$1 = class extends WebPlugin$1 {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode$1(key).trim();
			value = decode$1(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode$1(options.key);
			const encodedValue = encode$1(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin$1("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb$1() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64$1 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders$1 = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams$1 = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit$1 = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders$1(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb$1 = class extends WebPlugin$1 {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit$1(options, options.webFetchExtra);
		const urlParams = buildUrlParams$1(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64$1(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin$1("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb$1() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle$1;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle$1 || (SystemBarsStyle$1 = {}));
/**
* Available system bar types.
*/
var SystemBarType$1;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType$1 || (SystemBarType$1 = {}));
var SystemBarsPluginWeb$1 = class extends WebPlugin$1 {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin$1("SystemBars", { web: () => new SystemBarsPluginWeb$1() });
// node_modules/.bun/@capgo+capacitor-updater@8.54.2+1d2841335984e9f5/node_modules/@capgo/capacitor-updater/dist/esm/history.js
var KEEP_FLAG_KEY = "__capgo_keep_url_path_after_reload";
var HISTORY_STORAGE_KEY = "__capgo_history_stack__";
var MAX_STACK_ENTRIES = 100;
if (typeof window !== "undefined" && typeof document !== "undefined" && typeof history !== "undefined") {
	const win = window;
	if (!win.__capgoHistoryPatched) {
		win.__capgoHistoryPatched = true;
		const isFeatureConfigured = () => {
			try {
				if (win.__capgoKeepUrlPathAfterReload) return true;
			} catch (_a) {}
			try {
				return window.localStorage.getItem(KEEP_FLAG_KEY) === "1";
			} catch (_b) {
				return false;
			}
		};
		const readStored = () => {
			try {
				const raw = window.sessionStorage.getItem(HISTORY_STORAGE_KEY);
				if (!raw) return {
					stack: [],
					index: -1
				};
				const parsed = JSON.parse(raw);
				if (!parsed || !Array.isArray(parsed.stack) || typeof parsed.index !== "number") return {
					stack: [],
					index: -1
				};
				return parsed;
			} catch (_a) {
				return {
					stack: [],
					index: -1
				};
			}
		};
		const writeStored = (stack, index) => {
			try {
				window.sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify({
					stack,
					index
				}));
			} catch (_a) {}
		};
		const clearStored = () => {
			try {
				window.sessionStorage.removeItem(HISTORY_STORAGE_KEY);
			} catch (_a) {}
		};
		const normalize = (url) => {
			try {
				const base = url !== null && url !== void 0 ? url : window.location.href;
				const parsed = new URL(base instanceof URL ? base.toString() : base, window.location.href);
				return `${parsed.pathname}${parsed.search}${parsed.hash}`;
			} catch (_a) {
				return null;
			}
		};
		const trimStack = (stack, index) => {
			if (stack.length <= MAX_STACK_ENTRIES) return {
				stack,
				index
			};
			const start = stack.length - MAX_STACK_ENTRIES;
			return {
				stack: stack.slice(start),
				index: Math.max(0, index - start)
			};
		};
		const runWhenReady = (fn) => {
			if (document.readyState === "complete" || document.readyState === "interactive") fn();
			else window.addEventListener("DOMContentLoaded", fn, { once: true });
		};
		let featureActive = false;
		let isRestoring = false;
		let restoreScheduled = false;
		const ensureCurrentTracked = () => {
			if (!featureActive) return;
			const stored = readStored();
			const current = normalize();
			if (!current) return;
			if (stored.stack.length === 0) {
				stored.stack.push(current);
				stored.index = 0;
				writeStored(stored.stack, stored.index);
				return;
			}
			if (stored.index < 0 || stored.index >= stored.stack.length) stored.index = stored.stack.length - 1;
			if (stored.stack[stored.index] !== current) {
				stored.stack[stored.index] = current;
				writeStored(stored.stack, stored.index);
			}
		};
		const record = (url, replace) => {
			if (!featureActive || isRestoring) return;
			const normalized = normalize(url);
			if (!normalized) return;
			let { stack, index } = readStored();
			if (stack.length === 0) {
				stack.push(normalized);
				index = stack.length - 1;
			} else if (replace) {
				if (index < 0 || index >= stack.length) index = stack.length - 1;
				stack[index] = normalized;
			} else if (index >= stack.length - 1) {
				stack.push(normalized);
				index = stack.length - 1;
			} else {
				stack = stack.slice(0, index + 1);
				stack.push(normalized);
				index = stack.length - 1;
			}
			({stack, index} = trimStack(stack, index));
			writeStored(stack, index);
		};
		const restoreHistory = () => {
			if (!featureActive || isRestoring) return;
			const stored = readStored();
			if (stored.stack.length === 0) {
				ensureCurrentTracked();
				return;
			}
			const targetIndex = stored.index >= 0 && stored.index < stored.stack.length ? stored.index : stored.stack.length - 1;
			const normalizedCurrent = normalize();
			if (stored.stack.length === 1 && normalizedCurrent === stored.stack[0]) return;
			const firstEntry = stored.stack[0];
			if (!firstEntry) return;
			isRestoring = true;
			try {
				history.replaceState(history.state, document.title, firstEntry);
				for (let i = 1; i < stored.stack.length; i += 1) history.pushState(history.state, document.title, stored.stack[i]);
			} catch (_a) {
				isRestoring = false;
				return;
			}
			isRestoring = false;
			const offset = targetIndex - (stored.stack.length - 1);
			if (offset !== 0) history.go(offset);
			else {
				history.replaceState(history.state, document.title, stored.stack[targetIndex]);
				window.dispatchEvent(new PopStateEvent("popstate"));
			}
		};
		const scheduleRestore = () => {
			if (!featureActive || restoreScheduled) return;
			restoreScheduled = true;
			runWhenReady(() => {
				restoreScheduled = false;
				restoreHistory();
			});
		};
		let originalPushState = null;
		let originalReplaceState = null;
		const popstateHandler = () => {
			if (!featureActive || isRestoring) return;
			const normalized = normalize();
			if (!normalized) return;
			const stored = readStored();
			const idx = stored.stack.lastIndexOf(normalized);
			if (idx >= 0) stored.index = idx;
			else {
				stored.stack.push(normalized);
				stored.index = stored.stack.length - 1;
			}
			const trimmed = trimStack(stored.stack, stored.index);
			writeStored(trimmed.stack, trimmed.index);
		};
		const patchHistory = () => {
			if (originalPushState && originalReplaceState) return;
			originalPushState = history.pushState;
			originalReplaceState = history.replaceState;
			history.pushState = function pushStatePatched(state, title, url) {
				const result = originalPushState === null || originalPushState === void 0 ? void 0 : originalPushState.call(history, state, title, url);
				record(url, false);
				return result;
			};
			history.replaceState = function replaceStatePatched(state, title, url) {
				const result = originalReplaceState === null || originalReplaceState === void 0 ? void 0 : originalReplaceState.call(history, state, title, url);
				record(url, true);
				return result;
			};
			window.addEventListener("popstate", popstateHandler);
		};
		const unpatchHistory = () => {
			if (originalPushState) {
				history.pushState = originalPushState;
				originalPushState = null;
			}
			if (originalReplaceState) {
				history.replaceState = originalReplaceState;
				originalReplaceState = null;
			}
			window.removeEventListener("popstate", popstateHandler);
		};
		const setFeatureActive = (enabled) => {
			if (featureActive === enabled) {
				if (featureActive) {
					ensureCurrentTracked();
					scheduleRestore();
				}
				return;
			}
			featureActive = enabled;
			if (featureActive) {
				patchHistory();
				ensureCurrentTracked();
				scheduleRestore();
			} else {
				unpatchHistory();
				clearStored();
			}
		};
		window.addEventListener("CapacitorUpdaterKeepUrlPathAfterReload", (event) => {
			var _a;
			const evt = event;
			const enabled = (_a = evt === null || evt === void 0 ? void 0 : evt.detail) === null || _a === void 0 ? void 0 : _a.enabled;
			if (typeof enabled === "boolean") {
				win.__capgoKeepUrlPathAfterReload = enabled;
				setFeatureActive(enabled);
			} else {
				win.__capgoKeepUrlPathAfterReload = true;
				setFeatureActive(true);
			}
		});
		setFeatureActive(isFeatureConfigured());
	}
}
// node_modules/.bun/@capgo+capacitor-updater@8.54.2+1d2841335984e9f5/node_modules/@capgo/capacitor-updater/dist/esm/definitions.js
/**
* Update availability status.
*
* @since 8.0.0
*/
var AppUpdateAvailability;
(function(AppUpdateAvailability) {
	/**
	* Update availability is unknown.
	* This typically means the check hasn't completed or failed.
	*/
	AppUpdateAvailability[AppUpdateAvailability["UNKNOWN"] = 0] = "UNKNOWN";
	/**
	* No update is available.
	* The installed version is the latest.
	*/
	AppUpdateAvailability[AppUpdateAvailability["UPDATE_NOT_AVAILABLE"] = 1] = "UPDATE_NOT_AVAILABLE";
	/**
	* An update is available for download.
	*/
	AppUpdateAvailability[AppUpdateAvailability["UPDATE_AVAILABLE"] = 2] = "UPDATE_AVAILABLE";
	/**
	* An update is currently being downloaded or installed.
	*/
	AppUpdateAvailability[AppUpdateAvailability["UPDATE_IN_PROGRESS"] = 3] = "UPDATE_IN_PROGRESS";
})(AppUpdateAvailability || (AppUpdateAvailability = {}));
/**
* Installation status for flexible updates (Android only).
*
* @since 8.0.0
*/
var FlexibleUpdateInstallStatus;
(function(FlexibleUpdateInstallStatus) {
	/**
	* Unknown install status.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["UNKNOWN"] = 0] = "UNKNOWN";
	/**
	* Download is pending and will start soon.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["PENDING"] = 1] = "PENDING";
	/**
	* Download is in progress.
	* Check `bytesDownloaded` and `totalBytesToDownload` for progress.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["DOWNLOADING"] = 2] = "DOWNLOADING";
	/**
	* The update is being installed.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["INSTALLING"] = 3] = "INSTALLING";
	/**
	* The update has been installed.
	* The app needs to be restarted to use the new version.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["INSTALLED"] = 4] = "INSTALLED";
	/**
	* The update failed to download or install.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["FAILED"] = 5] = "FAILED";
	/**
	* The update was canceled by the user.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["CANCELED"] = 6] = "CANCELED";
	/**
	* The update has been downloaded and is ready to install.
	* Call {@link CapacitorUpdaterPlugin.completeFlexibleUpdate} to install.
	*/
	FlexibleUpdateInstallStatus[FlexibleUpdateInstallStatus["DOWNLOADED"] = 11] = "DOWNLOADED";
})(FlexibleUpdateInstallStatus || (FlexibleUpdateInstallStatus = {}));
/**
* Result codes for app update operations.
*
* @since 8.0.0
*/
var AppUpdateResultCode;
(function(AppUpdateResultCode) {
	/**
	* The update completed successfully.
	*/
	AppUpdateResultCode[AppUpdateResultCode["OK"] = 0] = "OK";
	/**
	* The user canceled the update.
	*/
	AppUpdateResultCode[AppUpdateResultCode["CANCELED"] = 1] = "CANCELED";
	/**
	* The update failed.
	*/
	AppUpdateResultCode[AppUpdateResultCode["FAILED"] = 2] = "FAILED";
	/**
	* No update is available.
	*/
	AppUpdateResultCode[AppUpdateResultCode["NOT_AVAILABLE"] = 3] = "NOT_AVAILABLE";
	/**
	* The requested update type is not allowed.
	* For example, trying to perform an immediate update when only flexible is allowed.
	*/
	AppUpdateResultCode[AppUpdateResultCode["NOT_ALLOWED"] = 4] = "NOT_ALLOWED";
	/**
	* Required information is missing.
	* This can happen if {@link CapacitorUpdaterPlugin.getAppUpdateInfo} wasn't called first.
	*/
	AppUpdateResultCode[AppUpdateResultCode["INFO_MISSING"] = 5] = "INFO_MISSING";
})(AppUpdateResultCode || (AppUpdateResultCode = {}));
// \0vite/preload-helper.js
var scriptRel = "modulepreload";
var assetsURL = function(dep) {
	return "/" + dep;
};
var seen = {};
var failedCssLinks = {};
var isCssPreloadUrl = function isCssPreloadUrl(url) {
	return url.pathname.endsWith(".css");
};
var preloadOnce = function preloadOnce(seen, href, preload) {
	if (href in seen) return seen[href];
	const promise = preload();
	if (!promise) {
		seen[href] = void 0;
		return;
	}
	const preloadPromise = promise.then(() => {
		seen[href] = void 0;
	}, (err) => {
		delete seen[href];
		throw err;
	});
	seen[href] = preloadPromise;
	return preloadPromise;
};
var __vitePreload = function preload(baseModule, deps, importerUrl) {
	let promise = Promise.resolve();
	if (deps && deps.length > 0) {
		let preloadedHrefs;
		const cspNonceMeta = document.querySelector("meta[property=csp-nonce]");
		const cspNonce = cspNonceMeta?.nonce || cspNonceMeta?.getAttribute("nonce");
		function allSettled(promises) {
			return Promise.all(promises.map((p) => Promise.resolve(p).then((value) => ({
				status: "fulfilled",
				value
			}), (reason) => ({
				status: "rejected",
				reason
			}))));
		}
		function importMetaResolve(specifier) {
			if (import.meta.resolve) return new URL(import.meta.resolve(specifier));
			return new URL(
				specifier,
				/** #__KEEP__ */
				import.meta.url
			);
		}
		promise = allSettled(deps.map((depString) => {
			depString = assetsURL(depString, importerUrl);
			const dep = importMetaResolve(depString);
			const isCss = isCssPreloadUrl(dep);
			return preloadOnce(seen, dep.href, () => {
				if (preloadedHrefs === void 0) {
					preloadedHrefs = {
						all: /* @__PURE__ */ new Set(),
						styles: /* @__PURE__ */ new Set()
					};
					const links = document.getElementsByTagName("link");
					for (let i = links.length - 1; i >= 0; i--) {
						const link = links[i];
						preloadedHrefs.all.add(link.href);
						if (link.rel === "stylesheet") preloadedHrefs.styles.add(link.href);
					}
				}
				const preloadedHrefSet = isCss ? preloadedHrefs.styles : preloadedHrefs.all;
				const failedCssLink = isCss ? failedCssLinks[dep.href] : void 0;
				if (!failedCssLink && preloadedHrefSet.has(dep.href)) return;
				const link = document.createElement("link");
				link.rel = isCss ? "stylesheet" : scriptRel;
				if (!isCss) link.as = "script";
				link.crossOrigin = "";
				link.href = dep.href;
				if (cspNonce) link.setAttribute("nonce", cspNonce);
				if (failedCssLink) delete failedCssLinks[dep.href];
				if (failedCssLink?.isConnected) failedCssLink.replaceWith(link);
				else document.head.appendChild(link);
				if (isCss) return new Promise((res, rej) => {
					const handleSettle = (e) => {
						link.removeEventListener("load", handleSettle);
						link.removeEventListener("error", handleSettle);
						if (e.type === "error") {
							failedCssLinks[dep.href] = link;
							rej(/* @__PURE__ */ new Error(`Unable to preload CSS for ${dep}`));
						} else res(e);
					};
					link.addEventListener("load", handleSettle);
					link.addEventListener("error", handleSettle);
				});
			});
		}).filter((p) => p !== void 0));
	}
	function handlePreloadError(err) {
		const e = new Event("vite:preloadError", { cancelable: true });
		e.payload = err;
		window.dispatchEvent(e);
		if (!e.defaultPrevented) throw err;
	}
	return promise.then((res) => {
		for (const item of res || []) {
			if (item.status !== "rejected") continue;
			handlePreloadError(item.reason);
		}
		return baseModule().catch(handlePreloadError);
	});
};
// node_modules/.bun/@capgo+capacitor-updater@8.54.2+1d2841335984e9f5/node_modules/@capgo/capacitor-updater/dist/esm/index.js
var CapacitorUpdater = registerPlugin$1("CapacitorUpdater", { web: () => __vitePreload(() => import("./web-_Nh9zvc8.js").then((m) => new m.CapacitorUpdaterWeb()), []) });
// node_modules/.bun/@capacitor+core@9.0.0/node_modules/@capacitor/core/dist/index.js
/*! Capacitor: https://capacitorjs.com/ - MIT License */
var ExceptionCode;
(function(ExceptionCode) {
	/**
	* API is not implemented.
	*
	* This usually means the API can't be used because it is not implemented for
	* the current platform.
	*/
	ExceptionCode["Unimplemented"] = "UNIMPLEMENTED";
	/**
	* API is not available.
	*
	* This means the API can't be used right now because:
	*   - it is currently missing a prerequisite, such as network connectivity
	*   - it requires a particular platform or browser version
	*/
	ExceptionCode["Unavailable"] = "UNAVAILABLE";
})(ExceptionCode || (ExceptionCode = {}));
var CapacitorException = class extends Error {
	constructor(message, code, data) {
		super(message);
		this.message = message;
		this.code = code;
		this.data = data;
	}
};
var getPlatformId = (win) => {
	var _a, _b;
	if (win === null || win === void 0 ? void 0 : win.androidBridge) return "android";
	else if ((_b = (_a = win === null || win === void 0 ? void 0 : win.webkit) === null || _a === void 0 ? void 0 : _a.messageHandlers) === null || _b === void 0 ? void 0 : _b.bridge) return "ios";
	else return "web";
};
var createCapacitor = (win) => {
	const capCustomPlatform = win.CapacitorCustomPlatform || null;
	const cap = win.Capacitor || {};
	const Plugins = cap.Plugins = cap.Plugins || {};
	const getPlatform = () => {
		return capCustomPlatform !== null ? capCustomPlatform.name : getPlatformId(win);
	};
	const isNativePlatform = () => getPlatform() !== "web";
	const isPluginAvailable = (pluginName) => {
		const plugin = registeredPlugins.get(pluginName);
		if (plugin === null || plugin === void 0 ? void 0 : plugin.platforms.has(getPlatform())) return true;
		if (getPluginHeader(pluginName)) return true;
		return false;
	};
	const getPluginHeader = (pluginName) => {
		var _a;
		return (_a = cap.PluginHeaders) === null || _a === void 0 ? void 0 : _a.find((h) => h.name === pluginName);
	};
	const handleError = (err) => win.console.error(err);
	const registeredPlugins = /* @__PURE__ */ new Map();
	const registerPlugin = (pluginName, jsImplementations = {}) => {
		const registeredPlugin = registeredPlugins.get(pluginName);
		if (registeredPlugin) {
			console.warn(`Capacitor plugin "${pluginName}" already registered. Cannot register plugins twice.`);
			return registeredPlugin.proxy;
		}
		const platform = getPlatform();
		const pluginHeader = getPluginHeader(pluginName);
		let jsImplementation;
		const loadPluginImplementation = async () => {
			if (!jsImplementation && platform in jsImplementations) jsImplementation = typeof jsImplementations[platform] === "function" ? jsImplementation = await jsImplementations[platform]() : jsImplementation = jsImplementations[platform];
			else if (capCustomPlatform !== null && !jsImplementation && "web" in jsImplementations) jsImplementation = typeof jsImplementations["web"] === "function" ? jsImplementation = await jsImplementations["web"]() : jsImplementation = jsImplementations["web"];
			return jsImplementation;
		};
		const createPluginMethod = (impl, prop) => {
			var _a, _b;
			if (pluginHeader) {
				const methodHeader = pluginHeader === null || pluginHeader === void 0 ? void 0 : pluginHeader.methods.find((m) => prop === m.name);
				if (methodHeader) {
					if (methodHeader.rtype === "promise") return (options) => cap.nativePromise(pluginName, prop.toString(), options);
					else return (options, callback) => cap.nativeCallback(pluginName, prop.toString(), options, callback);
				} else if (impl) return (_a = impl[prop]) === null || _a === void 0 ? void 0 : _a.bind(impl);
			} else if (impl) return (_b = impl[prop]) === null || _b === void 0 ? void 0 : _b.bind(impl);
			else throw new CapacitorException(`"${pluginName}" plugin is not implemented on ${platform}`, ExceptionCode.Unimplemented);
		};
		const createPluginMethodWrapper = (prop) => {
			let remove;
			const wrapper = (...args) => {
				const p = loadPluginImplementation().then((impl) => {
					const fn = createPluginMethod(impl, prop);
					if (fn) {
						const p = fn(...args);
						remove = p === null || p === void 0 ? void 0 : p.remove;
						return p;
					} else throw new CapacitorException(`"${pluginName}.${prop}()" is not implemented on ${platform}`, ExceptionCode.Unimplemented);
				});
				if (prop === "addListener") p.remove = async () => remove();
				return p;
			};
			wrapper.toString = () => `${prop.toString()}() { [capacitor code] }`;
			Object.defineProperty(wrapper, "name", {
				value: prop,
				writable: false,
				configurable: false
			});
			return wrapper;
		};
		const addListener = createPluginMethodWrapper("addListener");
		const removeListener = createPluginMethodWrapper("removeListener");
		const addListenerNative = (eventName, callback) => {
			const call = addListener({ eventName }, callback).then((callbackId) => callbackId);
			const remove = async () => {
				const callbackId = await call;
				await removeListener({
					eventName,
					callbackId
				});
			};
			const p = new Promise((resolve) => call.then(() => resolve({ remove })));
			p.remove = async () => {
				console.warn(`Using addListener() without 'await' is deprecated.`);
				await remove();
			};
			return p;
		};
		const proxy = new Proxy({}, { get(_, prop) {
			switch (prop) {
				case "$$typeof": return;
				case "toJSON": return () => ({});
				case "addListener": return pluginHeader ? addListenerNative : addListener;
				case "removeListener": return removeListener;
				default: return createPluginMethodWrapper(prop);
			}
		} });
		Plugins[pluginName] = proxy;
		registeredPlugins.set(pluginName, {
			name: pluginName,
			proxy,
			platforms: /* @__PURE__ */ new Set([...Object.keys(jsImplementations), ...pluginHeader ? [platform] : []])
		});
		return proxy;
	};
	if (!cap.convertFileSrc) cap.convertFileSrc = (filePath) => filePath;
	cap.getPlatform = getPlatform;
	cap.handleError = handleError;
	cap.isNativePlatform = isNativePlatform;
	cap.isPluginAvailable = isPluginAvailable;
	cap.registerPlugin = registerPlugin;
	cap.Exception = CapacitorException;
	cap.DEBUG = !!cap.DEBUG;
	cap.isLoggingEnabled = !!cap.isLoggingEnabled;
	return cap;
};
var initCapacitorGlobal = (win) => win.Capacitor = createCapacitor(win);
var Capacitor = /*#__PURE__*/ initCapacitorGlobal(typeof globalThis !== "undefined" ? globalThis : typeof self !== "undefined" ? self : typeof window !== "undefined" ? window : typeof global !== "undefined" ? global : {});
var registerPlugin = Capacitor.registerPlugin;
/**
* Base class web plugins should extend.
*/
var WebPlugin = class {
	constructor() {
		this.listeners = {};
		this.retainedEventArguments = {};
		this.windowListeners = {};
	}
	addListener(eventName, listenerFunc) {
		let firstListener = false;
		if (!this.listeners[eventName]) {
			this.listeners[eventName] = [];
			firstListener = true;
		}
		this.listeners[eventName].push(listenerFunc);
		const windowListener = this.windowListeners[eventName];
		if (windowListener && !windowListener.registered) this.addWindowListener(windowListener);
		if (firstListener) this.sendRetainedArgumentsForEvent(eventName);
		const remove = async () => this.removeListener(eventName, listenerFunc);
		return Promise.resolve({ remove });
	}
	async removeAllListeners() {
		this.listeners = {};
		for (const listener in this.windowListeners) this.removeWindowListener(this.windowListeners[listener]);
		this.windowListeners = {};
	}
	notifyListeners(eventName, data, retainUntilConsumed) {
		const listeners = this.listeners[eventName];
		if (!listeners) {
			if (retainUntilConsumed) {
				let args = this.retainedEventArguments[eventName];
				if (!args) args = [];
				args.push(data);
				this.retainedEventArguments[eventName] = args;
			}
			return;
		}
		listeners.forEach((listener) => listener(data));
	}
	hasListeners(eventName) {
		var _a;
		return !!((_a = this.listeners[eventName]) === null || _a === void 0 ? void 0 : _a.length);
	}
	registerWindowListener(windowEventName, pluginEventName) {
		this.windowListeners[pluginEventName] = {
			registered: false,
			windowEventName,
			pluginEventName,
			handler: (event) => {
				this.notifyListeners(pluginEventName, event);
			}
		};
	}
	unimplemented(msg = "not implemented") {
		return new Capacitor.Exception(msg, ExceptionCode.Unimplemented);
	}
	unavailable(msg = "not available") {
		return new Capacitor.Exception(msg, ExceptionCode.Unavailable);
	}
	async removeListener(eventName, listenerFunc) {
		const listeners = this.listeners[eventName];
		if (!listeners) return;
		const index = listeners.indexOf(listenerFunc);
		if (index !== -1) this.listeners[eventName].splice(index, 1);
		if (!this.listeners[eventName].length) this.removeWindowListener(this.windowListeners[eventName]);
	}
	addWindowListener(handle) {
		window.addEventListener(handle.windowEventName, handle.handler);
		handle.registered = true;
	}
	removeWindowListener(handle) {
		if (!handle) return;
		window.removeEventListener(handle.windowEventName, handle.handler);
		handle.registered = false;
	}
	sendRetainedArgumentsForEvent(eventName) {
		const args = this.retainedEventArguments[eventName];
		if (!args) return;
		delete this.retainedEventArguments[eventName];
		args.forEach((arg) => {
			this.notifyListeners(eventName, arg);
		});
	}
};
/******** END WEB VIEW PLUGIN ********/
/******** COOKIES PLUGIN ********/
/**
* Safely web encode a string value (inspired by js-cookie)
* @param str The string value to encode
*/
var encode = (str) => encodeURIComponent(str).replace(/%(2[346B]|5E|60|7C)/g, decodeURIComponent).replace(/[()]/g, escape);
/**
* Safely web decode a string value (inspired by js-cookie)
* @param str The string value to decode
*/
var decode = (str) => str.replace(/(%[\dA-F]{2})+/gi, decodeURIComponent);
var CapacitorCookiesPluginWeb = class extends WebPlugin {
	async getCookies() {
		const cookies = document.cookie;
		const cookieMap = {};
		cookies.split(";").forEach((cookie) => {
			if (cookie.length <= 0) return;
			let [key, value] = cookie.replace(/=/, "CAP_COOKIE").split("CAP_COOKIE");
			key = decode(key).trim();
			value = decode(value).trim();
			cookieMap[key] = value;
		});
		return cookieMap;
	}
	async setCookie(options) {
		try {
			const encodedKey = encode(options.key);
			const encodedValue = encode(options.value);
			const expires = options.expires ? `; expires=${options.expires.replace("expires=", "")}` : "";
			const path = (options.path || "/").replace("path=", "");
			const domain = options.url != null && options.url.length > 0 ? `domain=${options.url}` : "";
			document.cookie = `${encodedKey}=${encodedValue || ""}${expires}; path=${path}; ${domain};`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async deleteCookie(options) {
		try {
			document.cookie = `${options.key}=; Max-Age=0`;
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearCookies() {
		try {
			const cookies = document.cookie.split(";") || [];
			for (const cookie of cookies) document.cookie = cookie.replace(/^ +/, "").replace(/=.*/, `=;expires=${(/* @__PURE__ */ new Date()).toUTCString()};path=/`);
		} catch (error) {
			return Promise.reject(error);
		}
	}
	async clearAllCookies() {
		try {
			await this.clearCookies();
		} catch (error) {
			return Promise.reject(error);
		}
	}
};
registerPlugin("CapacitorCookies", { web: () => new CapacitorCookiesPluginWeb() });
/**
* Read in a Blob value and return it as a base64 string
* @param blob The blob value to convert to a base64 string
*/
var readBlobAsBase64 = async (blob) => new Promise((resolve, reject) => {
	const reader = new FileReader();
	reader.onload = () => {
		const base64String = reader.result;
		resolve(base64String.indexOf(",") >= 0 ? base64String.split(",")[1] : base64String);
	};
	reader.onerror = (error) => reject(error);
	reader.readAsDataURL(blob);
});
/**
* Normalize an HttpHeaders map by lowercasing all of the values
* @param headers The HttpHeaders object to normalize
*/
var normalizeHttpHeaders = (headers = {}) => {
	const originalKeys = Object.keys(headers);
	return Object.keys(headers).map((k) => k.toLocaleLowerCase()).reduce((acc, key, index) => {
		acc[key] = headers[originalKeys[index]];
		return acc;
	}, {});
};
/**
* Builds a string of url parameters that
* @param params A map of url parameters
* @param shouldEncode true if you should encodeURIComponent() the values (true by default)
*/
var buildUrlParams = (params, shouldEncode = true) => {
	if (!params) return null;
	return Object.entries(params).reduce((accumulator, entry) => {
		const [key, value] = entry;
		let encodedValue;
		let item;
		if (Array.isArray(value)) {
			item = "";
			value.forEach((str) => {
				encodedValue = shouldEncode ? encodeURIComponent(str) : str;
				item += `${key}=${encodedValue}&`;
			});
			item.slice(0, -1);
		} else {
			encodedValue = shouldEncode ? encodeURIComponent(value) : value;
			item = `${key}=${encodedValue}`;
		}
		return `${accumulator}&${item}`;
	}, "").substr(1);
};
/**
* Build the RequestInit object based on the options passed into the initial request
* @param options The Http plugin options
* @param extra Any extra RequestInit values
*/
var buildRequestInit = (options, extra = {}) => {
	const output = Object.assign({
		method: options.method || "GET",
		headers: options.headers
	}, extra);
	const type = normalizeHttpHeaders(options.headers)["content-type"] || "";
	if (typeof options.data === "string") output.body = options.data;
	else if (type.includes("application/x-www-form-urlencoded")) {
		const params = new URLSearchParams();
		for (const [key, value] of Object.entries(options.data || {})) params.set(key, value);
		output.body = params.toString();
	} else if (type.includes("multipart/form-data") || options.data instanceof FormData) {
		const form = new FormData();
		if (options.data instanceof FormData) options.data.forEach((value, key) => {
			form.append(key, value);
		});
		else for (const key of Object.keys(options.data)) form.append(key, options.data[key]);
		output.body = form;
		const headers = new Headers(output.headers);
		headers.delete("content-type");
		output.headers = headers;
	} else if (type.includes("application/json") || typeof options.data === "object") output.body = JSON.stringify(options.data);
	return output;
};
var CapacitorHttpPluginWeb = class extends WebPlugin {
	/**
	* Perform an Http request given a set of options
	* @param options Options to build the HTTP request
	*/
	async request(options) {
		const requestInit = buildRequestInit(options, options.webFetchExtra);
		const urlParams = buildUrlParams(options.params, options.shouldEncodeUrlParams);
		const url = urlParams ? `${options.url}?${urlParams}` : options.url;
		const response = await fetch(url, requestInit);
		const contentType = response.headers.get("content-type") || "";
		let { responseType = "text" } = response.ok ? options : {};
		if (contentType.includes("application/json")) responseType = "json";
		let data;
		let blob;
		switch (responseType) {
			case "arraybuffer":
			case "blob":
				blob = await response.blob();
				data = await readBlobAsBase64(blob);
				break;
			case "json":
				data = await response.json();
				break;
			default: data = await response.text();
		}
		const headers = {};
		response.headers.forEach((value, key) => {
			headers[key] = value;
		});
		return {
			data,
			headers,
			status: response.status,
			url: response.url
		};
	}
	/**
	* Perform an Http GET request given a set of options
	* @param options Options to build the HTTP request
	*/
	async get(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "GET" }));
	}
	/**
	* Perform an Http POST request given a set of options
	* @param options Options to build the HTTP request
	*/
	async post(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "POST" }));
	}
	/**
	* Perform an Http PUT request given a set of options
	* @param options Options to build the HTTP request
	*/
	async put(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PUT" }));
	}
	/**
	* Perform an Http PATCH request given a set of options
	* @param options Options to build the HTTP request
	*/
	async patch(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "PATCH" }));
	}
	/**
	* Perform an Http DELETE request given a set of options
	* @param options Options to build the HTTP request
	*/
	async delete(options) {
		return this.request(Object.assign(Object.assign({}, options), { method: "DELETE" }));
	}
};
registerPlugin("CapacitorHttp", { web: () => new CapacitorHttpPluginWeb() });
/******** END HTTP PLUGIN ********/
/******** SYSTEM BARS PLUGIN ********/
/**
* Available status bar styles.
*/
var SystemBarsStyle;
(function(SystemBarsStyle) {
	/**
	* Light system bar content on a dark background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Dark"] = "DARK";
	/**
	* For dark system bar content on a light background.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Light"] = "LIGHT";
	/**
	* The style is based on the device appearance or the underlying content.
	* If the device is using Dark mode, the system bars content will be light.
	* If the device is using Light mode, the system bars content will be dark.
	*
	* @since 8.0.0
	*/
	SystemBarsStyle["Default"] = "DEFAULT";
})(SystemBarsStyle || (SystemBarsStyle = {}));
/**
* Available system bar types.
*/
var SystemBarType;
(function(SystemBarType) {
	/**
	* The top status bar on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["StatusBar"] = "StatusBar";
	/**
	* The navigation bar (or gesture bar on iOS) on both Android and iOS.
	*
	* @since 8.0.0
	*/
	SystemBarType["NavigationBar"] = "NavigationBar";
})(SystemBarType || (SystemBarType = {}));
var SystemBarsPluginWeb = class extends WebPlugin {
	async setStyle() {
		this.unavailable("not available for web");
	}
	async setAnimation() {
		this.unavailable("not available for web");
	}
	async show() {
		this.unavailable("not available for web");
	}
	async hide() {
		this.unavailable("not available for web");
	}
};
registerPlugin("SystemBars", { web: () => new SystemBarsPluginWeb() });
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/plugin-instance.js
var AdMob = registerPlugin("AdMobPlus", { web: () => __vitePreload(() => import("./web-DA2y6DME.js").then((m) => new m.AdMobPlusWeb()), []) });
var started = false;
var startPromise = null;
var start = AdMob.start.bind(AdMob);
var ensureAdMobStarted = async () => {
	if (started) return;
	if (startPromise === null) startPromise = start().then((result) => {
		started = true;
		return result;
	}).catch((error) => {
		startPromise = null;
		throw error;
	});
	return startPromise;
};
AdMob.start = ensureAdMobStarted;
var adIsLoaded = AdMob.adIsLoaded.bind(AdMob);
AdMob.adIsLoaded = (async (...args) => {
	const result = await adIsLoaded(...args);
	return typeof result === "boolean" ? result : result.value === true;
});
var feedAdIsLoaded = AdMob.feedAdIsLoaded.bind(AdMob);
AdMob.feedAdIsLoaded = (async (...args) => {
	const result = await feedAdIsLoaded(...args);
	return typeof result === "boolean" ? result : result.value === true;
});
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/definitions.js
/**
* Maximum ad content rating enum used to restrict ads based on content rating.
*
* @since 1.0.0
*/
var MaxAdContentRating;
(function(MaxAdContentRating) {
	/** General Audiences */
	MaxAdContentRating["G"] = "G";
	/** Mature Audiences */
	MaxAdContentRating["MA"] = "MA";
	/** Parental Guidance */
	MaxAdContentRating["PG"] = "PG";
	/** Teen */
	MaxAdContentRating["T"] = "T";
	/** Unspecified rating */
	MaxAdContentRating["UNSPECIFIED"] = "";
})(MaxAdContentRating || (MaxAdContentRating = {}));
/**
* Consent status from Google's User Messaging Platform (UMP).
*
* @see https://developers.google.com/admob/ump/android/reference/com/google/android/ump/ConsentInformation.ConsentStatus
* @since 8.2.0
*/
var AdmobConsentStatus;
(function(AdmobConsentStatus) {
	/** User consent not required. */
	AdmobConsentStatus["NOT_REQUIRED"] = "NOT_REQUIRED";
	/** User consent already obtained. */
	AdmobConsentStatus["OBTAINED"] = "OBTAINED";
	/** User consent required but not yet obtained. */
	AdmobConsentStatus["REQUIRED"] = "REQUIRED";
	/** Unknown consent status. Call requestConsentInfo() to update it. */
	AdmobConsentStatus["UNKNOWN"] = "UNKNOWN";
})(AdmobConsentStatus || (AdmobConsentStatus = {}));
/**
* Privacy options requirement status from UMP.
*
* @see https://developers.google.com/admob/ump/android/reference/com/google/android/ump/ConsentInformation.PrivacyOptionsRequirementStatus
* @since 8.2.0
*/
var PrivacyOptionsRequirementStatus;
(function(PrivacyOptionsRequirementStatus) {
	/** Privacy options entry point is not required. */
	PrivacyOptionsRequirementStatus["NOT_REQUIRED"] = "NOT_REQUIRED";
	/** Privacy options entry point is required. */
	PrivacyOptionsRequirementStatus["REQUIRED"] = "REQUIRED";
	/** Privacy options requirement status is unknown. */
	PrivacyOptionsRequirementStatus["UNKNOWN"] = "UNKNOWN";
})(PrivacyOptionsRequirementStatus || (PrivacyOptionsRequirementStatus = {}));
/**
* Debug geography for testing UMP consent flows locally.
*
* @see https://developers.google.com/admob/ump/android/reference/com/google/android/ump/ConsentDebugSettings.DebugGeography
* @since 8.2.0
*/
var AdmobConsentDebugGeography;
(function(AdmobConsentDebugGeography) {
	/** Debug geography disabled. */
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["DISABLED"] = 0] = "DISABLED";
	/** Geography appears as in EEA for debug devices. */
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["EEA"] = 1] = "EEA";
	/**
	* Geography appears as not in EEA for debug devices.
	*
	* @deprecated Use OTHER instead.
	*/
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["NOT_EEA"] = 2] = "NOT_EEA";
	/** Geography appears as in a regulated US state for debug devices. */
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["US"] = 3] = "US";
	/** Geography appears as OTHER for debug devices. */
	AdmobConsentDebugGeography[AdmobConsentDebugGeography["OTHER"] = 4] = "OTHER";
})(AdmobConsentDebugGeography || (AdmobConsentDebugGeography = {}));
/**
* Tracking authorization status for iOS App Tracking Transparency.
*
* @since 1.0.0
*/
var TrackingAuthorizationStatus;
(function(TrackingAuthorizationStatus) {
	/** User has not yet received an authorization request */
	TrackingAuthorizationStatus[TrackingAuthorizationStatus["notDetermined"] = 0] = "notDetermined";
	/** User restricted, device is unable to provide authorization */
	TrackingAuthorizationStatus[TrackingAuthorizationStatus["restricted"] = 1] = "restricted";
	/** User denied authorization */
	TrackingAuthorizationStatus[TrackingAuthorizationStatus["denied"] = 2] = "denied";
	/** User authorized access */
	TrackingAuthorizationStatus[TrackingAuthorizationStatus["authorized"] = 3] = "authorized";
})(TrackingAuthorizationStatus || (TrackingAuthorizationStatus = {}));
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/events.js
/**
* Typed event name constants for {@link AdMobPlusPlugin.addListener}.
*
* @since 8.2.0
*/
var AdMobPlusEvents = {
	AdClick: "ad.click",
	AdDismiss: "ad.dismiss",
	AdImpression: "ad.impression",
	AdLoad: "ad.load",
	AdLoadFail: "ad.loadfail",
	AdReward: "ad.reward",
	AdShow: "ad.show",
	AdShowFail: "ad.showfail",
	BannerClick: "banner.click",
	BannerClose: "banner.close",
	BannerImpression: "banner.impression",
	BannerLoad: "banner.load",
	BannerLoadFail: "banner.loadfail",
	BannerOpen: "banner.open",
	BannerSizeChange: "banner.sizechange",
	InterstitialDismiss: "interstitial.dismiss",
	InterstitialImpression: "interstitial.impression",
	InterstitialLoad: "interstitial.load",
	InterstitialLoadFail: "interstitial.loadfail",
	InterstitialShow: "interstitial.show",
	InterstitialShowFail: "interstitial.showfail",
	RewardedDismiss: "rewarded.dismiss",
	RewardedImpression: "rewarded.impression",
	RewardedInterstitialDismiss: "rewardedi.dismiss",
	RewardedInterstitialImpression: "rewardedi.impression",
	RewardedInterstitialLoad: "rewardedi.load",
	RewardedInterstitialLoadFail: "rewardedi.loadfail",
	RewardedInterstitialReward: "rewardedi.reward",
	RewardedInterstitialShow: "rewardedi.show",
	RewardedInterstitialShowFail: "rewardedi.showfail",
	RewardedLoad: "rewarded.load",
	RewardedLoadFail: "rewarded.loadfail",
	RewardedReward: "rewarded.reward",
	RewardedShow: "rewarded.show",
	RewardedShowFail: "rewarded.showfail",
	FeedClick: "feed.click",
	FeedClose: "feed.close",
	FeedImpression: "feed.impression",
	FeedLoad: "feed.load",
	FeedLoadFail: "feed.loadfail",
	FeedOpen: "feed.open",
	FeedRefresh: "feed.refresh"
};
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/feed-ad.js
var MIN_AUTO_REFRESH_MS = 3e4;
/**
* High-level helper for in-feed native or banner ads.
*
* Policy: impressions and clicks are recorded only on the native overlay
* ({@link https://developers.google.com/admob/android/native/advanced | NativeAdView} /
* GADNativeAdView). Use a placeholder element in your HTML feed and call
* {@link FeedAd.attachTo} so the plugin keeps the overlay aligned on scroll and resize.
*/
var FeedAd = class {
	constructor(opts) {
		this.id = null;
		this.createPromise = null;
		this.stopSync = null;
		if (opts.autoRefreshMs !== void 0 && opts.autoRefreshMs !== null && opts.autoRefreshMs < 3e4) throw new Error(`autoRefreshMs must be at least ${MIN_AUTO_REFRESH_MS}`);
		this.opts = opts;
	}
	get feedAdId() {
		return this.id;
	}
	async create() {
		var _a;
		if (this.id !== null) return this.id;
		(_a = this.createPromise) !== null && _a !== void 0 || (this.createPromise = (async () => {
			await ensureAdMobStarted();
			const result = await AdMob.feedAdCreate(this.opts);
			this.id = result.id;
			return result.id;
		})().finally(() => {
			this.createPromise = null;
		}));
		return this.createPromise;
	}
	async load() {
		const id = await this.create();
		await AdMob.feedAdLoad({ id });
	}
	async isLoaded() {
		if (this.id === null) return false;
		return AdMob.feedAdIsLoaded({ id: this.id });
	}
	/**
	* Load the ad (if needed) and keep a native ad view aligned with `element`.
	*/
	async attachTo(element) {
		await this.load();
		this.startBoundsSync(element);
		await this.pushBounds(element);
	}
	async updatePosition(bounds) {
		const id = await this.create();
		await AdMob.feedAdUpdateBounds(Object.assign({ id }, bounds));
	}
	async setAutoRefresh(autoRefreshMs) {
		if (autoRefreshMs !== null && autoRefreshMs < 3e4) throw new Error(`autoRefreshMs must be at least ${MIN_AUTO_REFRESH_MS}`);
		const id = await this.create();
		await AdMob.feedAdSetAutoRefresh({
			id,
			autoRefreshMs
		});
	}
	async destroy() {
		this.stopBoundsSync();
		if (this.id !== null) {
			await AdMob.feedAdDestroy({ id: this.id });
			this.id = null;
		}
	}
	startBoundsSync(element) {
		this.stopBoundsSync();
		const onChange = () => {
			this.pushBounds(element);
		};
		const scrollTargets = [window];
		let parent = element.parentElement;
		while (parent) {
			scrollTargets.push(parent);
			parent = parent.parentElement;
		}
		scrollTargets.forEach((target) => {
			target.addEventListener("scroll", onChange, { passive: true });
		});
		window.addEventListener("resize", onChange, { passive: true });
		window.addEventListener("orientationchange", onChange);
		let resizeObserver;
		if (typeof ResizeObserver !== "undefined") {
			resizeObserver = new ResizeObserver(onChange);
			resizeObserver.observe(element);
		}
		this.stopSync = () => {
			scrollTargets.forEach((target) => {
				target.removeEventListener("scroll", onChange);
			});
			window.removeEventListener("resize", onChange);
			window.removeEventListener("orientationchange", onChange);
			resizeObserver === null || resizeObserver === void 0 || resizeObserver.disconnect();
		};
	}
	stopBoundsSync() {
		var _a;
		(_a = this.stopSync) === null || _a === void 0 || _a.call(this);
		this.stopSync = null;
	}
	async pushBounds(element) {
		if (this.id === null) return;
		const rect = element.getBoundingClientRect();
		const visible = rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < (window.innerHeight || document.documentElement.clientHeight);
		const density = Capacitor.isNativePlatform() ? window.devicePixelRatio || 1 : 1;
		await AdMob.feedAdUpdateBounds({
			id: this.id,
			x: rect.left,
			y: rect.top,
			width: rect.width,
			height: rect.height,
			visible,
			density
		});
	}
};
// node_modules/.bun/@capgo+capacitor-admob@file+..+3a7ef322fa77d354/node_modules/@capgo/capacitor-admob/dist/esm/index.js
var __classPrivateFieldGet = function(receiver, state, kind, f) {
	if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
	if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
	return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
};
var __classPrivateFieldSet = function(receiver, state, value, kind, f) {
	if (kind === "m") throw new TypeError("Private method is not writable");
	if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
	if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
	return kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value), value;
};
var _MobileAd_created;
var _MobileAd_init;
var _BannerAd_loaded;
var MobileAd = class MobileAd {
	constructor(opts) {
		_MobileAd_created.set(this, false);
		_MobileAd_init.set(this, null);
		this.opts = opts;
		this.id = MobileAd.nextId();
		MobileAd.allAds[this.id] = this;
	}
	static nextId() {
		MobileAd.idCounter += 1;
		return MobileAd.idCounter;
	}
	get adUnitId() {
		return this.opts.adUnitId;
	}
	async isLoaded() {
		await this.init();
		return AdMob.adIsLoaded({ id: this.id });
	}
	async load() {
		await this.init();
		return AdMob.adLoad(Object.assign(Object.assign({}, this.opts), { id: this.id }));
	}
	async show() {
		await this.init();
		return AdMob.adShow({ id: this.id });
	}
	async hide() {
		await this.init();
		return AdMob.adHide({ id: this.id });
	}
	async init() {
		var _a;
		if (__classPrivateFieldGet(this, _MobileAd_created, "f")) return;
		await ensureAdMobStarted();
		if (__classPrivateFieldGet(this, _MobileAd_init, "f") === null) {
			const cls = (_a = this.constructor.cls) !== null && _a !== void 0 ? _a : this.constructor.name;
			__classPrivateFieldSet(this, _MobileAd_init, AdMob.adCreate(Object.assign(Object.assign({}, this.opts), {
				id: this.id,
				cls
			})), "f");
		}
		await __classPrivateFieldGet(this, _MobileAd_init, "f");
		__classPrivateFieldSet(this, _MobileAd_created, true, "f");
	}
};
_MobileAd_created = /* @__PURE__ */ new WeakMap(), _MobileAd_init = /* @__PURE__ */ new WeakMap();
MobileAd.allAds = {};
MobileAd.idCounter = 0;
var BannerAd = class extends MobileAd {
	constructor(opts) {
		super(Object.assign({ position: "bottom" }, opts));
		_BannerAd_loaded.set(this, false);
	}
	isLoaded() {
		return super.isLoaded();
	}
	async load() {
		await super.load();
		__classPrivateFieldSet(this, _BannerAd_loaded, true, "f");
	}
	async show() {
		if (!__classPrivateFieldGet(this, _BannerAd_loaded, "f")) await this.load();
		await super.show();
	}
	hide() {
		return super.hide();
	}
};
_BannerAd_loaded = /* @__PURE__ */ new WeakMap();
BannerAd.cls = "BannerAd";
var InterstitialAd = class extends MobileAd {
	isLoaded() {
		return super.isLoaded();
	}
	async load() {
		return super.load();
	}
	async show() {
		return super.show();
	}
};
InterstitialAd.cls = "InterstitialAd";
var RewardedAd = class extends MobileAd {
	isLoaded() {
		return super.isLoaded();
	}
	async load() {
		return super.load();
	}
	async show() {
		return super.show();
	}
};
RewardedAd.cls = "RewardedAd";
var RewardedInterstitialAd = class extends MobileAd {
	isLoaded() {
		return super.isLoaded();
	}
	async load() {
		return super.load();
	}
	async show() {
		return super.show();
	}
};
RewardedInterstitialAd.cls = "RewardedInterstitialAd";
// src/js/example.js
var ui = {
	start: document.getElementById("startButton"),
	configure: document.getElementById("configureButton"),
	requestConfig: document.getElementById("requestConfigButton"),
	appVolume: document.getElementById("appVolume"),
	contentRating: document.getElementById("contentRating"),
	testDeviceId: document.getElementById("testDeviceId"),
	appMuted: document.getElementById("appMuted"),
	sameAppKey: document.getElementById("sameAppKey"),
	childDirected: document.getElementById("childDirected"),
	underAge: document.getElementById("underAge"),
	bannerUnitId: document.getElementById("bannerUnitId"),
	bannerPosition: document.getElementById("bannerPosition"),
	bannerLoad: document.getElementById("bannerLoadButton"),
	bannerShow: document.getElementById("bannerShowButton"),
	bannerHide: document.getElementById("bannerHideButton"),
	bannerHideTop: document.getElementById("bannerHideTopButton"),
	bannerHideBottom: document.getElementById("bannerHideBottomButton"),
	interstitialUnitId: document.getElementById("interstitialUnitId"),
	interstitialLoad: document.getElementById("interstitialLoadButton"),
	interstitialShow: document.getElementById("interstitialShowButton"),
	rewardedUnitId: document.getElementById("rewardedUnitId"),
	rewardedLoad: document.getElementById("rewardedLoadButton"),
	rewardedShow: document.getElementById("rewardedShowButton"),
	trackingStatus: document.getElementById("trackingStatusButton"),
	requestTracking: document.getElementById("requestTrackingButton"),
	removeListeners: document.getElementById("removeListenersButton"),
	clearLog: document.getElementById("clearLogButton"),
	log: document.getElementById("logOutput")
};
var bannerAdTop = null;
var bannerAdBottom = null;
var bannerConfig = {
	unitId: "",
	position: "bottom"
};
var interstitialAd = null;
var interstitialConfig = { unitId: "" };
var rewardedAd = null;
var rewardedConfig = { unitId: "" };
var eventListenerHandles = [];
var eventNames = [
	"ad.click",
	"ad.dismiss",
	"ad.impression",
	"ad.load",
	"ad.loadfail",
	"ad.reward",
	"ad.show",
	"ad.showfail",
	"banner.click",
	"banner.close",
	"banner.impression",
	"banner.load",
	"banner.loadfail",
	"banner.open",
	"banner.sizechange",
	"interstitial.dismiss",
	"interstitial.impression",
	"interstitial.load",
	"interstitial.loadfail",
	"interstitial.show",
	"interstitial.showfail",
	"rewarded.dismiss",
	"rewarded.impression",
	"rewarded.load",
	"rewarded.loadfail",
	"rewarded.reward",
	"rewarded.show",
	"rewarded.showfail",
	"rewardedi.dismiss",
	"rewardedi.impression",
	"rewardedi.load",
	"rewardedi.loadfail",
	"rewardedi.reward",
	"rewardedi.show",
	"rewardedi.showfail"
];
var formatDetails = (details) => {
	if (details === void 0) return "";
	if (details === null) return "null";
	if (details instanceof Error) return `${details.message}\n${details.stack ?? ""}`;
	if (typeof details === "object") try {
		return JSON.stringify(details, null, 2);
	} catch (err) {
		return String(details);
	}
	return String(details);
};
var log = (message, details) => {
	const entry = `[${(/* @__PURE__ */ new Date()).toISOString().split("T")[1].replace("Z", "")}] ${message}${details !== void 0 ? `\n${formatDetails(details)}` : ""}`;
	if (ui.log.textContent.startsWith("Logs will appear here.")) ui.log.textContent = entry;
	else ui.log.textContent = `${entry}\n\n${ui.log.textContent}`;
	if (details !== void 0) console.log(message, details);
	else console.log(message);
};
var parseNumber = (value, fallback) => {
	const parsed = Number.parseFloat(value);
	return Number.isFinite(parsed) ? parsed : fallback;
};
var registerEventListeners = () => {
	if (eventListenerHandles.length > 0) return;
	eventNames.forEach((eventName) => {
		const handlePromise = AdMob.addListener(eventName, (event) => {
			log(`Event: ${eventName}`, event);
		});
		eventListenerHandles.push(handlePromise);
	});
	log("AdMob listeners registered for SDK events.");
};
var removeEventListeners = async () => {
	if (eventListenerHandles.length === 0) {
		log("No listeners to remove.");
		return;
	}
	const handles = await Promise.all(eventListenerHandles);
	await Promise.allSettled(handles.map((handle) => handle.remove()));
	eventListenerHandles = [];
	log("All AdMob listeners removed. Reload to re-register.");
};
var startAdMob = async () => {
	try {
		await AdMob.start();
		log("AdMob SDK started.");
	} catch (error) {
		log("Failed to start AdMob.", error);
	}
};
var applyAppConfig = async () => {
	const volume = Math.min(1, Math.max(0, parseNumber(ui.appVolume.value, .5)));
	const muted = ui.appMuted.checked;
	try {
		await AdMob.configure({
			appVolume: volume,
			appMuted: muted
		});
		log("App configuration applied.", {
			appVolume: volume,
			appMuted: muted
		});
	} catch (error) {
		log("Failed to apply app configuration.", error);
	}
};
var applyRequestConfig = async () => {
	const rating = ui.contentRating.value;
	const testIds = ui.testDeviceId.value.split(",").map((entry) => entry.trim()).filter((entry) => entry.length > 0);
	const sameAppKey = ui.sameAppKey.checked;
	const childDirected = ui.childDirected.checked;
	const underAge = ui.underAge.checked;
	const requestConfig = {};
	if (rating) requestConfig.maxAdContentRating = rating;
	if (sameAppKey) requestConfig.sameAppKey = true;
	if (childDirected) requestConfig.tagForChildDirectedTreatment = true;
	if (underAge) requestConfig.tagForUnderAgeOfConsent = true;
	if (testIds.length > 0) requestConfig.testDeviceIds = testIds;
	try {
		await AdMob.configRequest(requestConfig);
		log("Request configuration applied.", requestConfig);
	} catch (error) {
		log("Failed to apply request configuration.", error);
	}
};
var ensureBannerInstance = (unitId, position) => {
	if (position === "top") {
		if (!bannerAdTop || bannerConfig.unitId !== unitId) bannerAdTop = new BannerAd({
			adUnitId: unitId,
			position: "top"
		});
		return bannerAdTop;
	} else {
		if (!bannerAdBottom || bannerConfig.unitId !== unitId) bannerAdBottom = new BannerAd({
			adUnitId: unitId,
			position: "bottom"
		});
		return bannerAdBottom;
	}
};
var loadBanner = async () => {
	const unitId = ui.bannerUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide a banner ad unit ID before loading.");
		return;
	}
	const position = ui.bannerPosition.value === "top" ? "top" : "bottom";
	try {
		await ensureBannerInstance(unitId, position).load();
		log("Banner load requested.", {
			unitId,
			position
		});
	} catch (error) {
		log("Failed to load banner.", error);
	}
};
var showBanner = async () => {
	const unitId = ui.bannerUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide a banner ad unit ID before showing.");
		return;
	}
	const position = ui.bannerPosition.value === "top" ? "top" : "bottom";
	try {
		await ensureBannerInstance(unitId, position).show();
		log("Banner show requested.", {
			unitId,
			position
		});
	} catch (error) {
		log("Failed to show banner.", error);
	}
};
var hideBanner = async () => {
	const position = ui.bannerPosition.value === "top" ? "top" : "bottom";
	const bannerAd = position === "top" ? bannerAdTop : bannerAdBottom;
	if (!bannerAd) {
		log(`No ${position} banner ad initialised yet.`);
		return;
	}
	try {
		await bannerAd.hide();
		log(`Banner hide requested for ${position} banner.`);
	} catch (error) {
		log(`Failed to hide ${position} banner.`, error);
	}
};
var hideBannerTop = async () => {
	if (!bannerAdTop) {
		log("No top banner ad initialised yet.");
		return;
	}
	try {
		await bannerAdTop.hide();
		log("Top banner hide requested.");
	} catch (error) {
		log("Failed to hide top banner.", error);
	}
};
var hideBannerBottom = async () => {
	if (!bannerAdBottom) {
		log("No bottom banner ad initialised yet.");
		return;
	}
	try {
		await bannerAdBottom.hide();
		log("Bottom banner hide requested.");
	} catch (error) {
		log("Failed to hide bottom banner.", error);
	}
};
var ensureInterstitialInstance = (unitId) => {
	if (!interstitialAd || interstitialConfig.unitId !== unitId) {
		interstitialAd = new InterstitialAd({ adUnitId: unitId });
		interstitialConfig = { unitId };
	}
	return interstitialAd;
};
var loadInterstitial = async () => {
	const unitId = ui.interstitialUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide an interstitial ad unit ID before loading.");
		return;
	}
	try {
		await ensureInterstitialInstance(unitId).load();
		log("Interstitial load requested.", { unitId });
	} catch (error) {
		log("Failed to load interstitial.", error);
	}
};
var showInterstitial = async () => {
	const unitId = ui.interstitialUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide an interstitial ad unit ID before showing.");
		return;
	}
	try {
		await ensureInterstitialInstance(unitId).show();
		log("Interstitial show requested.", { unitId });
	} catch (error) {
		log("Failed to show interstitial.", error);
	}
};
var ensureRewardedInstance = (unitId) => {
	if (!rewardedAd || rewardedConfig.unitId !== unitId) {
		rewardedAd = new RewardedAd({ adUnitId: unitId });
		rewardedConfig = { unitId };
	}
	return rewardedAd;
};
var loadRewarded = async () => {
	const unitId = ui.rewardedUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide a rewarded ad unit ID before loading.");
		return;
	}
	try {
		await ensureRewardedInstance(unitId).load();
		log("Rewarded load requested.", { unitId });
	} catch (error) {
		log("Failed to load rewarded ad.", error);
	}
};
var showRewarded = async () => {
	const unitId = ui.rewardedUnitId.value.trim();
	if (unitId.length === 0) {
		log("Provide a rewarded ad unit ID before showing.");
		return;
	}
	try {
		await ensureRewardedInstance(unitId).show();
		log("Rewarded show requested.", { unitId });
	} catch (error) {
		log("Failed to show rewarded ad.", error);
	}
};
var getTrackingStatus = async () => {
	try {
		log("Tracking authorisation status.", await AdMob.trackingAuthorizationStatus());
	} catch (error) {
		log("Failed to fetch tracking status.", error);
	}
};
var requestTracking = async () => {
	try {
		log("Tracking authorisation request result.", await AdMob.requestTrackingAuthorization());
	} catch (error) {
		log("Failed to request tracking authorisation.", error);
	}
};
ui.start.addEventListener("click", () => {
	startAdMob().catch((error) => log("Unexpected start error", error));
});
ui.configure.addEventListener("click", () => {
	applyAppConfig().catch((error) => log("Unexpected configure error", error));
});
ui.requestConfig.addEventListener("click", () => {
	applyRequestConfig().catch((error) => log("Unexpected request config error", error));
});
ui.bannerLoad.addEventListener("click", () => {
	loadBanner().catch((error) => log("Unexpected banner load error", error));
});
ui.bannerShow.addEventListener("click", () => {
	showBanner().catch((error) => log("Unexpected banner show error", error));
});
ui.bannerHide.addEventListener("click", () => {
	hideBanner().catch((error) => log("Unexpected banner hide error", error));
});
ui.bannerHideTop.addEventListener("click", () => {
	hideBannerTop().catch((error) => log("Unexpected top banner hide error", error));
});
ui.bannerHideBottom.addEventListener("click", () => {
	hideBannerBottom().catch((error) => log("Unexpected bottom banner hide error", error));
});
ui.interstitialLoad.addEventListener("click", () => {
	loadInterstitial().catch((error) => log("Unexpected interstitial load error", error));
});
ui.interstitialShow.addEventListener("click", () => {
	showInterstitial().catch((error) => log("Unexpected interstitial show error", error));
});
ui.rewardedLoad.addEventListener("click", () => {
	loadRewarded().catch((error) => log("Unexpected rewarded load error", error));
});
ui.rewardedShow.addEventListener("click", () => {
	showRewarded().catch((error) => log("Unexpected rewarded show error", error));
});
ui.trackingStatus.addEventListener("click", () => {
	getTrackingStatus().catch((error) => log("Unexpected tracking status error", error));
});
ui.requestTracking.addEventListener("click", () => {
	requestTracking().catch((error) => log("Unexpected tracking request error", error));
});
ui.removeListeners.addEventListener("click", () => {
	removeEventListeners().catch((error) => log("Unexpected listener removal error", error));
});
ui.clearLog.addEventListener("click", () => {
	ui.log.textContent = "Logs cleared.";
});
registerEventListeners();
log("AdMob playground ready. Start the SDK before requesting ads.");
if (Capacitor$1.isNativePlatform()) CapacitorUpdater.notifyAppReady().catch((error) => {
	console.error("Capgo notifyAppReady failed", error);
});
registerPlugin$1("SplashScreen", { web: () => __vitePreload(() => import("./web-CNcTINk8.js").then((m) => new m.SplashScreenWeb()), []) });
// src/js/feed.js
var NATIVE_TEST_UNIT = "ca-app-pub-3940256099942544/2247696110";
var BANNER_TEST_UNIT = "ca-app-pub-3940256099942544/6300978111";
var feedLog = document.getElementById("feedLog");
var feedList = document.getElementById("feedList");
var feedAds = [];
var attachedFeedSlotKeys = /* @__PURE__ */ new Set();
var feedAttachInProgress = false;
var logFeed = (message, details) => {
	const line = `[${(/* @__PURE__ */ new Date()).toISOString().split("T")[1].replace("Z", "")}] ${message}${details ? `\n${JSON.stringify(details, null, 2)}` : ""}`;
	if (feedLog.textContent.startsWith("Feed events")) feedLog.textContent = line;
	else feedLog.textContent = `${line}\n\n${feedLog.textContent}`;
};
var samplePosts = [
	{
		title: "Morning briefing",
		body: "Markets opened higher as tech led gains across major indices."
	},
	{
		title: "Local weather",
		body: "Sunny spells this afternoon with a light breeze from the west."
	},
	{
		title: "Community note",
		body: "The riverside path reopens after maintenance work wraps up Friday."
	},
	{
		title: "Weekend picks",
		body: "Three pop-up food stalls worth visiting before they move on."
	},
	{
		title: "Sports roundup",
		body: "Late goal seals a draw after a tense second half."
	},
	{
		title: "Travel tip",
		body: "Off-peak trains run every twenty minutes on Sundays."
	}
];
var buildFeed = () => {
	feedList.innerHTML = "";
	let adIndex = 0;
	samplePosts.forEach((post, index) => {
		const card = document.createElement("article");
		card.className = "feed-card";
		card.innerHTML = `<h3>${post.title}</h3><p>${post.body}</p>`;
		feedList.appendChild(card);
		if (index % 2 === 1) {
			const slot = document.createElement("div");
			slot.className = "feed-ad-slot";
			slot.dataset.adIndex = String(adIndex);
			slot.innerHTML = "<span class=\"feed-ad-label\">Sponsored (native overlay)</span><div class=\"feed-ad-placeholder\"></div>";
			feedList.appendChild(slot);
			adIndex += 1;
		}
	});
	const bannerSlot = document.createElement("div");
	bannerSlot.className = "feed-ad-slot banner";
	bannerSlot.dataset.adIndex = String(adIndex);
	bannerSlot.innerHTML = "<span class=\"feed-ad-label\">Sponsored (banner overlay)</span><div class=\"feed-ad-placeholder banner\"></div>";
	feedList.appendChild(bannerSlot);
};
var attachSlot = async (slot) => {
	const placeholder = slot.querySelector(".feed-ad-placeholder");
	if (!placeholder) return false;
	const isBanner = slot.classList.contains("banner");
	const positionKey = `feed-slot-${slot.dataset.adIndex}`;
	if (attachedFeedSlotKeys.has(positionKey)) return false;
	const feedAd = new FeedAd({
		format: isBanner ? "banner" : "native",
		adUnitId: isBanner ? BANNER_TEST_UNIT : NATIVE_TEST_UNIT,
		positionKey,
		autoRefreshMs: 6e4,
		nativeStyle: {
			backgroundColor: "#1c1c1c",
			headlineTextColor: "#ffffff",
			bodyTextColor: "#d0d0d0",
			ctaBackgroundColor: "#2563eb",
			ctaTextColor: "#ffffff"
		}
	});
	try {
		await feedAd.attachTo(placeholder);
		feedAds.push(feedAd);
		attachedFeedSlotKeys.add(positionKey);
		const minHeight = isBanner ? 60 : 280;
		placeholder.style.minHeight = `${minHeight}px`;
		logFeed(`Attached ${positionKey}`, { format: isBanner ? "banner" : "native" });
		return true;
	} catch (error) {
		await feedAd.destroy().catch(() => void 0);
		logFeed(`Failed to attach ${positionKey}`, error);
		return false;
	}
};
var attachFeedAds = async () => {
	if (!Capacitor$1.isNativePlatform()) {
		logFeed("Feed overlays require a native build. Placeholders are still visible on web.");
		return;
	}
	if (feedAttachInProgress) {
		logFeed("Feed attach already in progress");
		return;
	}
	const slots = [...feedList.querySelectorAll(".feed-ad-slot")].filter((slot) => {
		const positionKey = `feed-slot-${slot.dataset.adIndex}`;
		return !attachedFeedSlotKeys.has(positionKey);
	});
	if (slots.length === 0) {
		logFeed("All feed slots already attached");
		return;
	}
	feedAttachInProgress = true;
	try {
		await AdMob.start();
		for (const slot of slots) await attachSlot(slot);
	} finally {
		feedAttachInProgress = false;
	}
};
var registerFeedListeners = () => {
	[
		AdMobPlusEvents.FeedLoad,
		AdMobPlusEvents.FeedLoadFail,
		AdMobPlusEvents.FeedImpression,
		AdMobPlusEvents.FeedClick,
		AdMobPlusEvents.FeedOpen,
		AdMobPlusEvents.FeedClose,
		AdMobPlusEvents.FeedRefresh
	].forEach((eventName) => {
		AdMob.addListener(eventName, (event) => {
			logFeed(eventName, event);
		});
	});
};
buildFeed();
registerFeedListeners();
document.getElementById("feedStartButton")?.addEventListener("click", () => {
	attachFeedAds().catch((error) => logFeed("Feed setup failed", error));
});
document.getElementById("feedDestroyButton")?.addEventListener("click", () => {
	Promise.all(feedAds.map((ad) => ad.destroy())).then(() => {
		feedAds.length = 0;
		attachedFeedSlotKeys.clear();
		logFeed("All feed ads destroyed");
	}).catch((error) => logFeed("Destroy failed", error));
});
export { AppUpdateAvailability as n, WebPlugin$1 as r, WebPlugin as t };
