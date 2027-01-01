export const assertJobPort = (candidate) => {
  if (!candidate || typeof candidate.createJob !== "function") {
    throw new Error("JobPort must implement createJob()");
  }
  return true;
};
